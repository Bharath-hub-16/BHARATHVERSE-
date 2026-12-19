import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// These scripts use classic global bindings and load their images at runtime.
// Keep stable URLs for the scripts, animation frames and embedded resume.
const runtimeFiles = [
  'film.js', 'gallery.js', 'cinema.js', 'resume.html',
  'comic.png', 'typing.png', 'walk.png', 'turn.png'
];

export default {
  base: './',
  plugins: [{
    name: 'portfolio-runtime-files',
    apply: 'build',
    buildStart() {
      for (const fileName of runtimeFiles) {
        const source = readFileSync(resolve(process.cwd(), fileName));
        if (!source.length) throw new Error('Empty portfolio file: ' + fileName);
        this.emitFile({ type: 'asset', fileName, source });
      }
    }
  }]
};
