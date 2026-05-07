/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Channel {
  name: string;
  url: string;
  group: {
    title: string;
  };
  tvg: {
    id: string;
    name: string;
    logo: string;
  };
}

export interface Recording {
  id: string;
  channelName: string;
  channelUrl: string;
  startTime: number;
  duration: number; // in minutes
  status: 'scheduled' | 'recording' | 'completed' | 'failed';
  title: string;
  blobUrl?: string;
  fileSize?: number;
}

export interface Playlist {
  id: string;
  name: string;
  url: string;
  channels: Channel[];
  lastUpdated: number;
}
