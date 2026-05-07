/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import parser from 'iptv-playlist-parser';
import { Channel } from '../types';

export async function parseM3U(url: string): Promise<Channel[]> {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Falha ao buscar a lista');
    const content = await response.text();
    
    const result = parser.parse(content);
    return result.items.map((item) => ({
      name: item.name,
      url: item.url,
      group: {
        title: item.group.title || 'Sem Categoria',
      },
      tvg: {
        id: item.tvg.id,
        name: item.tvg.name,
        logo: item.tvg.logo,
      },
    }));
  } catch (error) {
    console.error('Error parsing M3U:', error);
    throw error;
  }
}
