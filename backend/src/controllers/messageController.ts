import { Request, Response } from 'express';
import { SlackService, ensureValidToken } from '../services/slackService';
import { getDatabase } from '../config/database';
import { MessageRequest, ScheduledMessage } from '../types';

export class MessageController {
  static async getChannels(req: Request, res: Response) {
    try {
      const user = req.user!;
      const validToken = await ensureValidToken(user);
      
      const slackService = new SlackService(validToken);
      const channels = await slackService.getChannels();
      
      res.json({ channels });
    } catch (error) {
      console.error('Get channels error:', error);
      res.status(500).json({ error: 'Failed to fetch channels' });
    }
  }

  static async sendMessage(req: Request, res: Response) {
    try {
      const user = req.user!;
      const { channel_id, message } = req.body as MessageRequest;

      if (!channel_id || !message) {
        return res.status(400).json({ error: 'Channel ID and message are required' });
      }

      const validToken = await ensureValidToken(user);
      const slackService = new SlackService(validToken);
      
      await slackService.sendMessage(channel_id, message);
      
      res.json({ success: true, message: 'Message sent successfully' });
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({ error: 'Failed to send message' });
    }
  }

  static async scheduleMessage(req: Request, res: Response) {
    try {
      const user = req.user!;
      const { channel_id, message, scheduled_time } = req.body as MessageRequest;

      if (!channel_id || !message || !scheduled_time) {
        return res.status(400).json({ 
          error: 'Channel ID, message, and scheduled time are required' 
        });
      }

      const scheduledDate = new Date(scheduled_time);
      if (scheduledDate <= new Date()) {
        return res.status(400).json({ error: 'Scheduled time must be in the future' });
      }

      const validToken = await ensureValidToken(user);
      const slackService = new SlackService(validToken);
      const channels = await slackService.getChannels();
      const channel = channels.find(c => c.id === channel_id);

      const db = await getDatabase();
      const result = await db.run(`
        INSERT INTO scheduled_messages (
          user_team_id, channel_id, channel_name, message, scheduled_time
        ) VALUES (?, ?, ?, ?, ?)
      `, [
        user.team_id,
        channel_id,
        channel?.name || 'Unknown Channel',
        message,
        Math.floor(scheduledDate.getTime() / 1000)
      ]);

      res.json({ 
        success: true, 
        message_id: result.lastID,
        message: 'Message scheduled successfully' 
      });
    } catch (error) {
      console.error('Schedule message error:', error);
      res.status(500).json({ error: 'Failed to schedule message' });
    }
  }

  static async getScheduledMessages(req: Request, res: Response) {
    try {
      const user = req.user!;
      const db = await getDatabase();
      
      const messages = await db.all<ScheduledMessage[]>(`
        SELECT * FROM scheduled_messages 
        WHERE user_team_id = ? 
        ORDER BY scheduled_time ASC
      `, [user.team_id]);

      res.json({ messages });
    } catch (error) {
      console.error('Get scheduled messages error:', error);
      res.status(500).json({ error: 'Failed to fetch scheduled messages' });
    }
  }

  static async cancelMessage(req: Request, res: Response) {
    try {
      const user = req.user!;
      const { messageId } = req.params;

      if (!messageId) {
        return res.status(400).json({ error: 'Message ID is required' });
      }

      const db = await getDatabase();
      const result = await db.run(`
        UPDATE scheduled_messages 
        SET status = 'cancelled' 
        WHERE id = ? AND user_team_id = ? AND status = 'pending'
      `, [messageId, user.team_id]);

      if (result.changes === 0) {
        return res.status(404).json({ error: 'Message not found or already processed' });
      }

      res.json({ success: true, message: 'Message cancelled successfully' });
    } catch (error) {
      console.error('Cancel message error:', error);
      res.status(500).json({ error: 'Failed to cancel message' });
    }
  }
}
