import { Component, input } from '@angular/core';
import { Poster, PosterVariant } from './catalog';

@Component({
  selector: 'app-poster-face',
  templateUrl: './poster-face.html',
  styleUrl: './poster-face.css',
})
export class PosterFace {
  readonly poster = input.required<Poster>();
  readonly variant = input.required<PosterVariant>();
}
