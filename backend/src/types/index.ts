export interface SlackTokens {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type: string;
  scope: string;
}

export interface DatabaseUser {
  id: number;
  team_id: string;
  team_name: string;
  user_id: string;
  access_token: string;
  refresh_token?: string;
  token_expires_at?: number;
  bot_token: string;
  bot_refresh_token?: string;
  bot_token_expires_at?: number;
  created_at: string;
  updated_at: string;
}

export interface SlackChannel {
  id: string;
  name: string;
  is_channel: boolean;
  is_group: boolean;
  is_private: boolean;
}

export interface ScheduledMessage {
  id: number;
  user_team_id: string;
  channel_id: string;
  channel_name: string;
  message: string;
  scheduled_time: number;
  status: 'pending' | 'sent' | 'failed' | 'cancelled';
  created_at: string;
  sent_at?: string;
}

export interface MessageRequest {
  channel_id: string;
  message: string;
  scheduled_time?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: DatabaseUser;
    }
  }
}
