import { Router } from '@angular/router';
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common'; // *ngFor
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faClock } from '@fortawesome/free-solid-svg-icons';
import { GameItemInterface } from '../../gameItem.interface';
import { GameDataService } from '../../game-data.service';
import { HumanPlaytimePipe } from '../../pipes/human-playtime.pipe';

@Component({
  selector: 'app-currently-playing',
  standalone: true,
  imports: [CommonModule, FontAwesomeModule, HumanPlaytimePipe],
  templateUrl: './currently-playing.component.html',
  styleUrl: './currently-playing.component.scss',
})
export class CurrentlyPlayingComponent {
  // @Input() decorator allows the parent pass data through it.
  @Input() currentlyPlaying: GameItemInterface[] = [];
  faClock = faClock;

  // Router to pass down single Game Details down a route
  constructor(
    private router: Router,
    private gameDataService: GameDataService,
  ) {}

  viewDetails(game: GameItemInterface): void {
    this.gameDataService.setSelectedGame(game);
    console.log('log: Sending data to /game-details: ' + game);
    this.router.navigate(['workspace/game-details']);
    // this.router.navigate(['/game-details', game.id]);
  }
}
