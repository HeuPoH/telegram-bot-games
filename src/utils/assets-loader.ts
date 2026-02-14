import path from 'node:path';

import fs from 'fs/promises';

export class AssetsLoader {
  constructor(
    private gamePath: string,
    private gameInfoFile: string,
  ) {}

  async loadGameInfo() {
    return this.loadFile(this.gameInfoFile);
  }

  async loadFile(fileName: string) {
    try {
      const filePath = path.join(this.gamePath, fileName);
      return await fs.readFile(filePath, 'utf8');
    } catch (error) {
      console.error(`Не удалось загрузить файл: ${fileName}`);
      throw error;
    }
  }
}
