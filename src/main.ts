import './styles/main.css';
import { CosmosEngine } from './cosmos/cosmosEngine';
import { CouplePhoto } from './data/content';
import { musicEngine } from './audio/musicEngine';
import { runStage1Calendar } from './stages/stage1Calendar';
import { runStage2BouquetAndStream } from './stages/stage2BouquetStream';
import { runStage3UniverseTap } from './stages/stage3UniverseTap';
import { runStage4HeartMorph } from './stages/stage4Heart';
import { runStage5EternalRoses, runStage6PhotoSphere } from './stages/stage5RosesAndSphere';
import { runStage7PolaroidsAndLetter, runStage8GiftAndScratch } from './stages/stage6LetterAndGift';
import { runStage9Finale } from './stages/stage7Finale';

const canvas = document.getElementById('cosmos-canvas') as HTMLCanvasElement;
const stageRoot = document.getElementById('stage-root') as HTMLElement;
const btnMusic = document.getElementById('btn-music') as HTMLButtonElement;
const btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
const btnSkip = document.getElementById('btn-skip') as HTMLButtonElement;

const photoModal = document.getElementById('photo-modal') as HTMLElement;
const photoModalImg = document.getElementById('photo-modal-img') as HTMLImageElement;
const photoModalCaption = document.getElementById('photo-modal-caption') as HTMLElement;
const photoModalClose = document.getElementById('photo-modal-close') as HTMLButtonElement;

const cosmos = new CosmosEngine(canvas);

function openPhotoModal(photo: CouplePhoto): void {
  photoModalImg.src = photo.src;
  photoModalCaption.textContent = photo.caption;
  photoModal.classList.remove('hidden');
}

function closePhotoModal(): void {
  photoModal.classList.add('hidden');
}

photoModalClose.addEventListener('click', closePhotoModal);
photoModal.querySelector('.photo-modal-backdrop')?.addEventListener('click', closePhotoModal);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePhotoModal();
});

btnMusic.addEventListener('click', () => {
  const playing = musicEngine.toggle();
  btnMusic.classList.toggle('playing', playing);
});

let cleanupCurrentStage: (() => void) | null = null;
let currentStageIdx = 0;

function runStage(idx: number): void {
  if (cleanupCurrentStage) {
    cleanupCurrentStage();
    cleanupCurrentStage = null;
  }
  currentStageIdx = idx;
  btnSkip.style.display = idx > 0 && idx < 8 ? 'inline-flex' : 'none';

  switch (idx) {
    case 0:
      cleanupCurrentStage = runStage1Calendar(
        stageRoot,
        cosmos,
        () => btnMusic.classList.add('playing'),
        () => runStage(1)
      );
      break;
    case 1:
      cleanupCurrentStage = runStage2BouquetAndStream(
        stageRoot,
        cosmos,
        openPhotoModal,
        () => runStage(2)
      );
      break;
    case 2:
      cleanupCurrentStage = runStage3UniverseTap(stageRoot, cosmos, () => runStage(3));
      break;
    case 3:
      cleanupCurrentStage = runStage4HeartMorph(stageRoot, cosmos, () => runStage(4));
      break;
    case 4:
      cleanupCurrentStage = runStage5EternalRoses(
        stageRoot,
        cosmos,
        openPhotoModal,
        () => runStage(5)
      );
      break;
    case 5:
      cleanupCurrentStage = runStage6PhotoSphere(stageRoot, cosmos, () => runStage(6));
      break;
    case 6:
      cleanupCurrentStage = runStage7PolaroidsAndLetter(
        stageRoot,
        cosmos,
        openPhotoModal,
        () => runStage(7)
      );
      break;
    case 7:
      cleanupCurrentStage = runStage8GiftAndScratch(stageRoot, cosmos, () => runStage(8));
      break;
    case 8:
      cleanupCurrentStage = runStage9Finale(stageRoot, cosmos, () => runStage(0));
      break;
  }
}

btnRestart.addEventListener('click', () => runStage(0));
btnSkip.addEventListener('click', () => {
  if (currentStageIdx < 8) {
    runStage(currentStageIdx + 1);
  }
});

runStage(0);
