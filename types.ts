
export interface Profile {
  name: string;
  bio: string;
  'created-at': number;
  'updated-at': number;
  'link-count': number;
}

export interface Link {
  'link-id': number;
  title: string;
  url: string;
  'added-at': number;
}


export interface ProfileWithLinks extends Profile {
  links: Link[];
}

export enum ContractError {
  ERR_NOT_FOUND = 404,
  ERR_UNAUTHORIZED = 401,
  ERR_ALREADY_EXISTS = 409,
  ERR_INVALID_INPUT = 400,
  ERR_MAX_LINKS_REACHED = 403
}
