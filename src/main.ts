import './ui/styles.css';
import { GameController } from './engine/GameController';

const canvasRoot = document.getElementById('canvas-root');
const overlayRoot = document.getElementById('overlay-root');

if (canvasRoot && overlayRoot) {
  new GameController(canvasRoot, overlayRoot);
}
