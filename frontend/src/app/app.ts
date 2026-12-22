import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Contacts } from './contacts';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, Contacts],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
