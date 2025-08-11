import { Request, Response } from 'express';
import { SlackService } from '../services/slackService';
import { getDatabase } from '../config/database';

export class AuthController {
  static async initiateAuth(req: Request, res: Response) {
    try {
      const authUrl = SlackService.generateAuthUrl(
        process.env.SLACK_CLIENT_ID!,
        process.env.SLACK_REDIRECT_URI!
      );
      
      res.json({ authUrl });
    } catch (error) {
      console.error('Auth initiation error:', error);
      res.status(500).json({ error: 'Failed to initiate authentication' });
    }
  }

  static async handleCallback(req: Request, res: Response) {
    try {
      console.log('=== OAuth Callback Received ===');
      console.log('Query params:', req.query);
      
      const { code, error } = req.query;

      if (error) {
        console.log('OAuth error:', error);
        return res.redirect(`${process.env.FRONTEND_URL}/auth/error?error=${error}`);
      }

      if (!code) {
        console.log('No code received');
        return res.redirect(`${process.env.FRONTEND_URL}/auth/error?error=no_code`);
      }

      console.log('Received OAuth code:', code);

      const tokenResponse = await SlackService.exchangeCodeForTokens(
        code as string,
        process.env.SLACK_CLIENT_ID!,
        process.env.SLACK_CLIENT_SECRET!,
        process.env.SLACK_REDIRECT_URI!
      );

      console.log('Token exchange successful');

      const db = await getDatabase();
      const now = Math.floor(Date.now() / 1000);

      await db.run(`
        INSERT OR REPLACE INTO users (
          team_id, team_name, user_id, access_token, refresh_token,
          token_expires_at, bot_token, bot_refresh_token, bot_token_expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        tokenResponse.team.id,
        tokenResponse.team.name,
        tokenResponse.authed_user.id,
        tokenResponse.access_token,
        tokenResponse.refresh_token,
        tokenResponse.expires_in ? now + tokenResponse.expires_in : null,
        tokenResponse.access_token,
        tokenResponse.refresh_token,
        tokenResponse.expires_in ? now + tokenResponse.expires_in : null
      ]);

      console.log('Tokens stored successfully');
      console.log('Redirecting to frontend...');

      res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${tokenResponse.team.id}`);
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/auth/error?error=callback_failed`);
    }
  }

  static async getCurrentUser(req: Request, res: Response) {
    try {
      const user = req.user!;
      
      res.json({
        team_id: user.team_id,
        team_name: user.team_name,
        user_id: user.user_id
      });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({ error: 'Failed to get user info' });
    }
  }
}
