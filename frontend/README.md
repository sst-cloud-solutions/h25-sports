# GoalGalaxy Sports Analytics & Engagement Platform

A comprehensive, production-ready frontend dashboard for soccer analytics built with React, Vite, and Tailwind CSS.

## Features

### 1. Live Match Score Display
- Real-time match score with team names and badges
- Live indicator with animated pulse effect
- Match minute display
- Venue and competition information

### 2. Player Statistics Table
- Comprehensive player stats including:
  - Passes (completed/attempted, accuracy %)
  - Shots (total, on target)
  - Tackles and interceptions
  - Distance run
  - Player rating
- **Sortable columns** - Click any header to sort
- **Team filter** - Filter by home team, away team, or show all
- Responsive table design

### 3. Match Events Timeline
- Chronological event feed with latest events first
- Event types:
  - Goals (with assist information)
  - Yellow cards
  - Red cards
  - Substitutions
- Color-coded badges for each event type
- Scrollable timeline for many events

### 4. Team Statistics Comparison
- Visual bar comparisons for:
  - Possession percentage
  - Shots and shots on target
  - Corners
  - Fouls
  - Cards (yellow and red)
  - Offsides
- Animated progress bars
- Color-coded (green for home, blue for away)

### 5. Responsive Dashboard Layout
- Mobile-first responsive design
- Breakpoints: mobile, tablet, desktop
- Sticky header navigation
- Grid-based layout system

## Design System

The application uses the **GoalGalaxy** design system (dark fantasy-football theme):

### Colors
- **Background**: #05071b (app), #0c0f29 (surface), #121845 (surface-alt)
- **Brand Primary**: #097aff
- **Text**: #ffffff (primary), rgba(255,255,255,0.75) (secondary)
- **Status**:
  - Success: #1fd286
  - Warning: #ffc857
  - Danger: #ff4b5c
  - Info: #38b6ff

### Typography
- Font Family: Satoshi (system fallback)
- Font Sizes: 11px - 28px
- Font Weights: 400, 500, 600, 700

### Components
All components follow the design system with consistent:
- Border radius (pill-shaped buttons, rounded cards)
- Spacing (4px - 40px scale)
- Shadows (soft and strong elevations)
- Animations and transitions

## Project Structure

```
src/
├── components/
│   ├── common/              # Reusable UI components
│   │   ├── Card.jsx         # Card container with variants
│   │   ├── Button.jsx       # Button with multiple variants
│   │   └── Badge.jsx        # Badge/pill component
│   ├── dashboard/           # Dashboard components
│   │   ├── MatchDashboard.jsx    # Main dashboard container
│   │   ├── ScoreCard.jsx         # Live score display
│   │   └── QuickStatsBar.jsx     # Quick stats overview
│   ├── player-stats/        # Player statistics
│   │   ├── PlayerStatsTable.jsx  # Table with sorting & filtering
│   │   └── PlayerStatsRow.jsx    # Individual player row
│   ├── events/              # Match events
│   │   ├── EventTimeline.jsx     # Events feed container
│   │   └── EventItem.jsx         # Individual event item
│   └── match-stats/         # Match statistics
│       ├── MatchStatsPanel.jsx   # Stats panel container
│       └── StatComparison.jsx    # Individual stat bar
├── services/
│   └── mockData.js          # Mock data service (API-ready)
├── styles/
│   └── tokens.css           # Design system CSS variables
├── App.jsx                  # Main app component
├── main.jsx                 # Entry point
└── index.css                # Global styles
```

## Technologies Used

- **React 18** - UI library with hooks
- **Vite 7.2.4** - Build tool and dev server
- **Tailwind CSS 4.1.17** - Utility-first CSS framework
- **JavaScript (ES6+)** - Modern JavaScript

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Navigate to the frontend directory:
```bash
cd D:\hackathon-project\h25-sports\frontend
```

2. Install dependencies (already installed):
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:5173
```

### Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Component Usage

### Card Component
```jsx
import Card from './components/common/Card';

<Card variant="primary">
  {/* Your content */}
</Card>

// Variants: 'primary', 'elevated', 'stat'
```

### Button Component
```jsx
import Button from './components/common/Button';

<Button variant="primary" onClick={handleClick}>
  Click Me
</Button>

// Variants: 'primary', 'primaryGhost', 'secondary', 'icon'
// Sizes: 'small', 'default', 'large'
```

### Badge Component
```jsx
import Badge from './components/common/Badge';

<Badge variant="success">LIVE</Badge>

// Variants: 'pill', 'brand', 'success', 'warning', 'danger', 'info'
```

## Mock Data Service

The application currently uses mock data from `services/mockData.js`. This service is structured to mimic API calls with:

- Promises with simulated latency
- Structured data matching real match feeds
- Easy transition to real API integration

### Connecting to Real API

To connect to a real API, update the functions in `mockData.js`:

```javascript
export const getMatchInfo = async () => {
  const response = await fetch('/api/match-info');
  return response.json();
};
```

## Match Data

The dashboard displays data from:
- **Match**: Manchester United 2-1 Everton
- **Competition**: Premier League 2025/26
- **Venue**: Old Trafford
- **Date**: November 24, 2025

## Key Features Implementation

### Sorting Player Stats
Click any column header in the Player Stats table to sort:
- Ascending/descending toggle
- Visual sort indicators
- Maintains filters while sorting

### Team Filtering
Use the filter buttons above the Player Stats table:
- All players
- Manchester United (MUN)
- Everton (EVE)

### Responsive Design
- **Mobile** (<768px): Single column layout, stacked components
- **Tablet** (768px-1024px): 2-column grid for stats
- **Desktop** (>1024px): Full 3-column layout with sidebar

### Loading States
- Spinner animation while fetching data
- Skeleton screens (can be added)
- Error handling for failed requests

## Customization

### Colors
Update CSS variables in `src/styles/tokens.css`:
```css
:root {
  --color-brand-primary: #097aff;
  /* Update other colors */}
```

### Typography
Modify font settings in `tokens.css`:
```css
:root {
  --font-family-base: 'Your Font', system-ui;
}
```

## Performance Optimizations

- Component memoization with `useMemo` for sorted/filtered data
- Lazy loading ready (React.lazy + Suspense)
- Efficient re-renders with proper state management
- Optimized Tailwind CSS purging in production

## Accessibility

- Semantic HTML elements
- ARIA labels for interactive elements
- Keyboard navigation support
- Focus visible states
- Screen reader friendly

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Future Enhancements

- [ ] Real-time WebSocket integration for live updates
- [ ] Additional match views (formations, heat maps)
- [ ] Player comparison tools
- [ ] Historical match data
- [ ] User authentication
- [ ] Favorites and bookmarking
- [ ] Social sharing features
- [ ] Advanced filtering and search
- [ ] Data export functionality
- [ ] Mobile app version

## License

This project is part of the H25 Sports Hackathon.

## Support

For issues or questions, please refer to the project documentation or contact the development team.

---

**Built with React + Vite + Tailwind CSS**

**Design System**: GoalGalaxy v1.0.0
