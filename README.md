# KnowYourRights Card - Base Mini App

Your pocket guide to rights during police interactions.

## Features

- **Know Your Rights Scripting & Guidance**: Situation-tailored scripts and plain-language explanations of legal rights
- **In-the-Moment Recording & Alerting**: Quick recording and discreet contact alerting
- **State-Specific Legal Insights**: Location-based legal information and rights summaries
- **Bilingual Content & Accessibility**: Full English and Spanish support
- **Auto-Generated Shareable Card**: Easy sharing of rights information

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Blockchain**: Base (via OnchainKit & MiniKit)
- **Styling**: Tailwind CSS with custom design system
- **Language**: TypeScript
- **Icons**: Lucide React

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   Copy `.env.local` and add your API keys

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Base Mini App Integration

This app is built as a Base Mini App using:
- MiniKitProvider for Base blockchain integration
- OnchainKit components for wallet connectivity
- Frame-ready architecture for Farcaster integration

## Core Components

- **Header**: Navigation with language switcher
- **StateGuideCard**: Location-specific rights information
- **ActionBtn**: Recording, alerting, and sharing actions
- **RightsScriptCard**: Interactive scripts with copy/speak functionality
- **AlertModal**: Emergency contact notification system
- **ShareOptions**: Multiple sharing methods

## Design System

- **Colors**: Purple gradient theme with glass morphism
- **Typography**: Inter font with semantic sizing
- **Motion**: Smooth transitions with proper easing
- **Layout**: Mobile-first responsive design
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support

## Legal Disclaimer

This app provides general information about legal rights and should not be considered legal advice. Always consult with a qualified attorney for specific legal situations.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details
