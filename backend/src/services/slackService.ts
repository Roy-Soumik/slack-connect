import { WebClient } from '@slack/web-api';
import { getDatabase } from '../config/database';
import { SlackTokens, DatabaseUser, SlackChannel } from '../types';

export class SlackService {
  private client: WebClient;

  constructor(token?: string) {
    this.client = new WebClient(token);
  }

  static generateAuthUrl(clientId: string, redirectUri: string): string {
    const scopes = [
      'channels:read',
      'chat:write',
      'chat:write.public',
      'users:read',
      'groups:read'
    ].join(',');

    const params = new URLSearchParams({
      client_id: clientId,
      scope: scopes,
      redirect_uri: redirectUri,
      response_type: 'code'
    });

    return `https://slack.com/oauth/v2/authorize?${params.toString()}`;
  }

  static async exchangeCodeForTokens(
    code: string,
    clientId: string,
    clientSecret: string,
    redirectUri: string
  ): Promise<any> {
    const client = new WebClient();
    
    const response = await client.oauth.v2.access({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri
    });

    if (!response.ok) {
      throw new Error(`OAuth exchange failed: ${response.error}`);
    }

    return response;
  }

  static async refreshAccessToken(
    refreshToken: string,
    clientId: string,
    clientSecret: string
  ): Promise<SlackTokens> {
    const client = new WebClient();

    const response = await client.oauth.v2.access({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    });

    if (!response.ok) {
      throw new Error(`Token refresh failed: ${response.error}`);
    }

    return {
      access_token: response.access_token as string,
      refresh_token: response.refresh_token as string,
      expires_in: response.expires_in as number,
      token_type: response.token_type as string,
      scope: response.scope as string
    };
  }

  async getChannels(): Promise<SlackChannel[]> {
    const response = await this.client.conversations.list({
      types: 'public_channel,private_channel'
    });

    if (!response.ok || !response.channels) {
      throw new Error('Failed to fetch channels');
    }

    return response.channels.map(channel => ({
      id: channel.id!,
      name: channel.name!,
      is_channel: channel.is_channel || false,
      is_group: channel.is_group || false,
      is_private: channel.is_private || false
    }));
  }

  async sendMessage(channelId: string, text: string): Promise<void> {
    const response = await this.client.chat.postMessage({
      channel: channelId,
      text
    });

    if (!response.ok) {
      throw new Error(`Failed to send message: ${response.error}`);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.auth.test();
      return response.ok === true;
    } catch (error) {
      return false;
    }
  }
}

export async function ensureValidToken(user: DatabaseUser): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  
  if (user.bot_token_expires_at && user.bot_token_expires_at <= now) {
    if (!user.bot_refresh_token) {
      throw new Error('Bot token expired and no refresh token available');
    }

    const tokens = await SlackService.refreshAccessToken(
      user.bot_refresh_token,
      process.env.SLACK_CLIENT_ID!,
      process.env.SLACK_CLIENT_SECRET!
    );

    const db = await getDatabase();
    await db.run(
      `UPDATE users SET 
        bot_token = ?, 
        bot_refresh_token = ?, 
        bot_token_expires_at = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE team_id = ?`,
      [
        tokens.access_token,
        tokens.refresh_token,
        tokens.expires_in ? now + tokens.expires_in : null,
        user.team_id
      ]
    );

    return tokens.access_token;
  }

  return user.bot_token;
}
