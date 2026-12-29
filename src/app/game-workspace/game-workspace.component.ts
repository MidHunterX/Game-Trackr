import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { Router } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { GameItemInterface } from '../gameItem.interface';
import { GameDataService } from '../game-data.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBars, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { ElementRef, ViewChild } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { HostListener } from '@angular/core';

@Component({
  selector: 'app-game-workspace',
  standalone: true,
  imports: [CommonModule, RouterOutlet, FontAwesomeModule, NgOptimizedImage],
  templateUrl: './game-workspace.component.html',
  styleUrl: './game-workspace.component.scss',
})
export class GameWorkspaceComponent implements OnInit {
  faBars = faBars;
  faBack = faArrowLeft;

  games: GameItemInterface[] = [];
  game: GameItemInterface | undefined;

  // Censorship
  filteredSidebarGames: GameItemInterface[] = [];
  isCensored: boolean = true;

  @ViewChild('sidebarContainer') sidebarContainer!: ElementRef;

  constructor(
    // private router: Router,
    private gameDataService: GameDataService,
  ) {}

  ngOnInit(): void {
    if (this.gameDataService.isDataLoaded()) {
      this.games = this.gameDataService.getGamesData();
    } else {
      fetch('public/games.json')
        .then((response) => response.json())
        .then((data: GameItemInterface[]) => {
          this.games = data;
          this.gameDataService.setGamesData(data); // Store data in service
        })
        .catch((error) => console.error('Error loading GameData:', error));
    }

    // Subscribe to censorship state
    this.gameDataService.isCensored$.subscribe((val) => {
      this.isCensored = val;
      this.updateSidebarList();
    });

    this.scrollToSelectedGame();

    // Subscribe to changes
    this.gameDataService.selectedGameChanged.subscribe({
      next: (game: GameItemInterface | undefined) => {
        this.game = game;
      },
      error: (err) => console.error('Error loading game:', err),
    });
  }

  // ===== KEYBOARD NAVIGATION =====
  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable)
    ) {
      return;
    }
    const list = this.filteredSidebarGames;
    if (!list.length) return;
    const thisIndex = this.game ? list.indexOf(this.game) : -1;
    let nextIndex = thisIndex;
    switch (event.key) {
      case 'ArrowDown':
        nextIndex =
          thisIndex < 0 ? 0 : Math.min(thisIndex + 1, list.length - 1);
        break;
      case 'ArrowRight':
        nextIndex =
          thisIndex < 0 ? 0 : Math.min(thisIndex + 1, list.length - 1);
        break;
      case 'ArrowUp':
        nextIndex =
          thisIndex < 0 ? list.length - 1 : Math.max(thisIndex - 1, 0);
        break;
      case 'ArrowLeft':
        nextIndex =
          thisIndex < 0 ? list.length - 1 : Math.max(thisIndex - 1, 0);
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = list.length - 1;
        break;
      default:
        return; // not a navigation key
    }
    if (nextIndex !== thisIndex) {
      event.preventDefault(); // prevent page scroll on arrow keys
      this.gameDataService.setSelectedGame(list[nextIndex]);
      // scrollToSelectedGame is triggered by selectedGameChanged subscription,
      // but we can call it directly too for responsiveness.
      this.scrollToSelectedGame();
    }
  }

  // Scroll to selected game in Sidebar
  scrollToSelectedGame(): void {
    setTimeout(() => {
      const selectedElement = document.getElementById('selected-game');
      console.log(
        'log: Finding scrollbar selected element: ' +
          selectedElement?.innerText,
      );
      if (selectedElement) {
        selectedElement.scrollIntoView({
          behavior: 'smooth', // smooth | instant
          block: 'center', // nearest | end | start | center
        });
      }
    }, 100); // Wait for DOM
  }

  viewDetails(game: GameItemInterface): void {
    this.gameDataService.setSelectedGame(game);
    console.log('log: Sending data to /game-details: ' + game);
    // this.router.navigate(['workspace/game-details']);
  }

  updateSidebarList() {
    if (this.isCensored) {
      this.filteredSidebarGames = this.games.filter(
        (g) => !this.gameDataService.isNSFW(g),
      );
    } else {
      this.filteredSidebarGames = [...this.games];
    }
  }
}
