export interface ApiRequest {
  id: string;
  name: string;
  method: string;
  url: string;
}

export interface Collection {
  id: string;
  name: string;
  filePath: string;
  requests: ApiRequest[];
}

export type RequestType = "http" | "curl";