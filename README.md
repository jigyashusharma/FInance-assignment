# FinBoard - Finance Dashboard

A customizable finance dashboard with real-time widgets, API integrations, drag-and-drop layout, and persistent state. Built with Next.js 14, TypeScript, and modern web technologies.

![FinBoard Dashboard](https://via.placeholder.com/800x400/1f2937/ffffff?text=FinBoard+Dashboard)

## ✨ Features

### 🎯 Core Features
- **Widget System**: Add, remove, rename, duplicate, and drag-rearrange widgets
- **Real-time Data**: Configurable polling intervals with live updates
- **Multiple Widget Types**: Cards, Tables, and Charts with different visualizations
- **API Integrations**: Support for Alpha Vantage, Finnhub, and Indian API
- **Persistent State**: Automatic localStorage persistence with JSON export/import
- **Theme Support**: Light/Dark/System theme with smooth transitions
- **Responsive Design**: Mobile-first design that works on all devices

### 📊 Widget Types
- **Cards Widget**: Display watchlist and top gainers in card format
- **Table Widget**: Paginated tables with search, filtering, and sorting
- **Chart Widget**: Line and candlestick charts with multiple time intervals

### 🔧 Configuration
- **Provider Selection**: Choose between different finance API providers
- **Endpoint Configuration**: Quote, candles, top gainers, and watchlist endpoints
- **Field Selection**: JSON explorer for selecting specific data fields
- **Format Options**: Currency, percentage, and compact number formatting
- **Refresh Intervals**: Configurable polling from 5 seconds to 10 minutes

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- API keys for finance providers (optional - demo mode available)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd finboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.local.example .env.local
   ```
   
   Edit `.env.local` and add your API keys:
   ```env
   NEXT_PUBLIC_ALPHA_VANTAGE_KEY=your_alpha_vantage_key_here
   NEXT_PUBLIC_FINNHUB_KEY=your_finnhub_key_here
   NEXT_PUBLIC_INDIANAPI_KEY=your_indian_api_key_here
   NEXT_PUBLIC_DEMO_MODE=false
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔑 API Keys Setup

### Alpha Vantage
1. Visit [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Sign up for a free account
3. Get your API key
4. Add to `.env.local`: `NEXT_PUBLIC_ALPHA_VANTAGE_KEY=your_key`

### Finnhub
1. Visit [Finnhub](https://finnhub.io/register)
2. Create a free account
3. Get your API key
4. Add to `.env.local`: `NEXT_PUBLIC_FINNHUB_KEY=your_key`

### Indian API
1. Visit [Indian API](https://indianapi.com)
2. Sign up for an account
3. Get your API key
4. Add to `.env.local`: `NEXT_PUBLIC_INDIANAPI_KEY=your_key`

### Demo Mode
If you don't have API keys, you can run in demo mode:
```env
NEXT_PUBLIC_DEMO_MODE=true
```

This will use mock data for all providers.

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── globals.css        # Global styles and theme
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Dashboard page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── widgets/          # Widget components
│   ├── dashboard.tsx     # Main dashboard
│   ├── navbar.tsx        # Navigation bar
│   └── providers.tsx     # Context providers
├── hooks/                # Custom React hooks
│   ├── useWidgetData.ts  # Widget data fetching
│   ├── useTheme.ts       # Theme management
│   └── useLocalStorage.ts # Local storage utilities
├── lib/                  # Utility libraries
│   ├── constants.ts      # App constants
│   ├── format.ts         # Number/date formatting
│   ├── numbers.ts        # Math utilities
│   ├── storage.ts        # Storage utilities
│   ├── utils.ts          # General utilities
│   └── zodSchemas.ts     # Validation schemas
├── services/             # API services
│   ├── adapters/         # API adapters
│   └── financeClient.ts  # Finance API client
├── state/                # State management
│   └── dashboard.store.ts # Zustand store
├── types/                # TypeScript types
│   ├── finance.ts        # Finance API types
│   └── widget.ts         # Widget types
└── tests/                # Test files
    ├── setup.ts          # Test setup
    ├── adapters.spec.ts  # Adapter tests
    └── widgets.spec.tsx  # Widget tests
```

## 🛠️ Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
npm run type-check   # Run TypeScript type checking

# Testing
npm run test         # Run tests
npm run test:ui      # Run tests with UI
npm run test:coverage # Run tests with coverage

# Git Hooks
npm run prepare      # Install Husky git hooks
```

## 🎨 Customization

### Adding New Widget Types

1. Create a new widget component in `src/components/widgets/`
2. Add the widget type to `WidgetType` in `src/types/widget.ts`
3. Update the widget renderer in `WidgetShell`
4. Add configuration options in `WidgetConfigDrawer`

### Adding New API Providers

1. Create a new adapter in `src/services/adapters/`
2. Implement the `FinanceAPI` interface
3. Add the provider to the `Provider` type
4. Update the `financeClient` to include the new adapter

### Theming

The app uses CSS custom properties for theming. You can customize colors in `src/app/globals.css`:

```css
:root {
  --primary: 142.1 76.2% 36.3%;        /* Green */
  --secondary: 210 40% 98%;            /* Light gray */
  --background: 0 0% 100%;             /* White */
  --foreground: 222.2 84% 4.9%;        /* Dark gray */
}
```

## 🧪 Testing

The project uses Vitest and React Testing Library for testing:

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test -- --watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm run test adapters.spec.ts
```

### Test Structure
- **Unit Tests**: Test individual functions and components
- **Integration Tests**: Test component interactions
- **API Tests**: Test API adapters with mocked responses

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect your repository to Vercel**
2. **Set environment variables** in Vercel dashboard:
   - `NEXT_PUBLIC_ALPHA_VANTAGE_KEY`
   - `NEXT_PUBLIC_FINNHUB_KEY`
   - `NEXT_PUBLIC_INDIANAPI_KEY`
   - `NEXT_PUBLIC_DEMO_MODE` (set to `true` for demo)

3. **Deploy**: Vercel will automatically deploy on every push

### Other Platforms

The app can be deployed to any platform that supports Next.js:

- **Netlify**: Use the Next.js build command
- **Railway**: Connect your GitHub repository
- **Docker**: Use the included Dockerfile

## 📊 Performance

### Optimizations
- **Code Splitting**: Widgets are lazy-loaded
- **Caching**: React Query provides intelligent caching
- **Virtualization**: Large tables use virtual scrolling
- **Memoization**: Expensive calculations are memoized

### Bundle Size
- **Initial Load**: ~200KB gzipped
- **Widgets**: ~50KB per widget type
- **Charts**: ~100KB for chart components

## 🔒 Security

### API Keys
- API keys are stored as environment variables
- Never commit API keys to version control
- Use different keys for development and production

### Rate Limiting
- Built-in rate limiting for API calls
- Exponential backoff for failed requests
- Configurable retry policies

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- Follow the existing code style
- Write tests for new features
- Update documentation as needed
- Use conventional commit messages

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [Zustand](https://zustand-demo.pmnd.rs/) - State management
- [React Query](https://tanstack.com/query) - Data fetching
- [Recharts](https://recharts.org/) - Chart library
- [Lucide React](https://lucide.dev/) - Icons

## 📞 Support

If you have any questions or need help:

1. **Check the documentation** above
2. **Search existing issues** on GitHub
3. **Create a new issue** with detailed information
4. **Join our community** discussions

---

**Built with ❤️ using modern web technologies**