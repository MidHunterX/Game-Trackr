import { Component, OnInit } from '@angular/core';
import { GameCardsComponent } from './game-cards/game-cards.component';
import { CurrentlyPlayingComponent } from './currently-playing/currently-playing.component';
import { RecentlyPlayedComponent } from './recently-played/recently-played.component';
import { GameItemInterface } from '../gameItem.interface';
import { GameDataService } from '../game-data.service';
import { HeroSectionComponent } from './hero-section/hero-section.component';

@Component({
  selector: 'app-game-home',
  standalone: true,
  imports: [GameCardsComponent, CurrentlyPlayingComponent, RecentlyPlayedComponent, HeroSectionComponent],
  templateUrl: './game-home.component.html',
  styleUrl: './game-home.component.scss',
})
export class GameHomeComponent implements OnInit {
  games: GameItemInterface[] = [];
  mostRecent: GameItemInterface | undefined;
  currentlyPlaying: GameItemInterface[] = [];
  recentlyPlayed: GameItemInterface[] = [];
  remainingGames: GameItemInterface[] = [];

  constructor(private gameDataService: GameDataService) {}

  ngOnInit(): void {
    if (this.gameDataService.isDataLoaded()) {
      this.games = this.gameDataService.getGamesData();
      this.splitGamesData();
    } else {
      fetch('public/games.json')
        .then((response) => response.json())
        .then((data: GameItemInterface[]) => {
          this.games = data;
          this.gameDataService.setGamesData(data); // Store data in service
          this.splitGamesData();
        })
        .catch((error) => console.error('Error loading GameData:', error));
    }

    fetch('public/games-playing.json')
      .then((response) => response.json())
      .then((data: GameItemInterface[]) => {
        this.currentlyPlaying = data;
      })
      .catch((error) => console.error('Error loading Currently Playing Games:', error));
  }

  splitGamesData(): void {
    this.mostRecent = this.games[0];
    this.recentlyPlayed = this.games.slice(1, 3);
    this.remainingGames = this.games.slice(3);
  }
}
