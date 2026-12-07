export type MaxWebAppUser = {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  language_code: string;
  photo_url: string;
};

// Source https://core.telegram.org/bots/webapps#webappinitdata
export type MaxWebAppInitData = {
  query_id: string;
  auth_date: string;
  hash: string;
  start_param?: string;
  user: MaxWebAppUser;
  chat: {
    id: number;
    type: string;
  };
  chat_type?: string;
  chat_instance?: string;
};
