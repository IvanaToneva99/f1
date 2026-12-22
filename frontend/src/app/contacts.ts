import { Component } from '@angular/core';

@Component({
  selector: 'app-contacts',
  templateUrl: './contacts.html',
  styleUrl: './contacts.css',
})
export class Contacts {
  protected readonly instagram = '@formulastorebulgaria';
  protected readonly instagramUrl = 'https://www.instagram.com/formulastorebulgaria/';
  protected readonly email = 'formulastorebulgaria@gmail.com';
  protected readonly phone = '+359879668166';
  protected readonly phoneLabel = '+359 87 966 8166';
}
