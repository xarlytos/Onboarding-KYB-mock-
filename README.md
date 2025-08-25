# KYB Onboarding Application

A complete Know Your Business (KYB) onboarding application built with React, TypeScript, and modern web technologies. Features a multi-step wizard, real-time validation, file upload with hashing, and comprehensive accessibility support.

## 🚀 Features

### Core Functionality
- **Multi-step KYB Wizard**: 3-step process for company verification
  - Company Information
  - Legal Representatives  
  - Document Upload
- **Auto-save Draft**: Automatic draft saving with localStorage persistence
- **File Upload**: Drag & drop with SHA-256 hashing via Web Workers
- **Real-time Validation**: Form validation with Zod schemas
- **Status Polling**: Real-time status updates during verification
- **Mock API**: Complete MSW integration simulating real backend

### Technical Features
- **TypeScript**: Full type safety throughout the application
- **React 18**: Latest React with concurrent features
- **React Router**: Client-side routing with lazy loading
- **React Hook Form**: Performant forms with validation
- **Tailwind CSS**: Utility-first styling with dark mode support
- **i18n**: Internationalization (Spanish/English)
- **Accessibility**: WCAG compliant with screen reader support
- **Testing**: Unit tests with Vitest, E2E with Playwright

### User Experience
- **Dark/Light Mode**: Theme switcher with system preference detection
- **Responsive Design**: Mobile-first responsive layout
- **Loading States**: Proper loading and error states
- **Progress Tracking**: Visual step indicator
- **Auto-complete**: Form auto-completion and suggestions

## 🛠️ Technology Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + PostCSS
- **Routing**: React Router DOM
- **Forms**: React Hook Form + Zod validation
- **State Management**: React hooks + localStorage
- **API Mocking**: Mock Service Worker (MSW)
- **i18n**: react-i18next
- **Testing**: Vitest + Testing Library + Playwright
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **File Handling**: Native Web APIs + Web Workers

## 🏗️ Project Structure

```
src/
├── app/                    # App configuration
│   ├── App.tsx            # Main app component
│   ├── routes.tsx         # Route definitions
│   └── providers/         # Context providers
├── components/            # Reusable UI components
│   ├── StepWizard.tsx    # Step progress indicator
│   ├── FormSection.tsx   # Form section wrapper
│   ├── FileDropzone.tsx  # File upload component
│   └── ...
├── features/kyb/          # KYB feature module
│   ├── pages/            # Page components
│   ├── steps/            # Wizard step components
│   ├── components/       # Feature-specific components
│   ├── hooks/            # Custom hooks
│   ├── schemas/          # Zod validation schemas
│   └── services/         # API services
├── lib/                   # Utility libraries
│   ├── cif.ts            # Spanish ID validation
│   ├── storage.ts        # localStorage utilities
│   ├── files.ts          # File handling utilities
│   └── a11y.ts           # Accessibility utilities
├── mocks/                # MSW mock definitions
├── locales/              # i18n translations
├── workers/              # Web workers
└── styles/               # Global styles
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or pnpm

### Installation

1. **Clone and install dependencies**:
```bash
git clone <repository>
cd kyb-onboarding
npm install
```

2. **Initialize MSW**:
```bash
npm run msw:init
```

3. **Start development server**:
```bash
npm run dev
```

4. **Open application**:
Navigate to `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run E2E tests
- `npm run lint` - Lint code
- `npm run format` - Format code

## 📱 Usage Guide

### Demo Flow

1. **Login** (`/login`):
   - Enter any email address
   - Click "Send Code" 
   - Enter any 6-digit code (or leave empty)
   - Click "Sign In"

2. **KYB Wizard** (`/kyb`):
   - **Step 1**: Fill company information (name, CIF, country, address)
   - **Step 2**: Add legal representatives with ownership percentages
   - **Step 3**: Upload documents (PDF, JPG, PNG up to 10MB)
   - Forms auto-save every 2 seconds

3. **Status Page** (`/kyb/status`):
   - View verification progress
   - Automatic polling every 5 seconds
   - Timeline of events

4. **Results** (`/kyb/result`):
   - View final verification result
   - Print or download certificate

### Demo Data

The application includes realistic mock data:
- **Valid CIF**: B12345674, A28017895
- **Valid DNI**: 12345678Z, 87654321X  
- **Valid NIE**: X1234567L, Y7654321X
- **Countries**: Spain, France, Germany, etc.
- **Document Types**: Articles of incorporation, tax certificates, etc.

## 🧪 Testing

### Unit Tests
```bash
npm run test
```

Tests cover:
- CIF/NIF/NIE validation logic
- Zod schema validation
- Storage utilities
- Component rendering

### E2E Tests
```bash
npm run test:e2e
```

E2E tests cover:
- Complete KYB flow
- Form validation
- Auto-save functionality
- Keyboard navigation

## ♿ Accessibility

The application follows WCAG 2.1 AA guidelines:

- **Keyboard Navigation**: Full keyboard support with focus management
- **Screen Readers**: Proper ARIA labels and live regions
- **Color Contrast**: Meets WCAG contrast requirements
- **Focus Management**: Clear focus indicators and logical tab order
- **Semantic HTML**: Proper use of headings, labels, and landmarks

### Accessibility Features
- Skip links for keyboard users
- Screen reader announcements for status changes
- High contrast mode support
- Reduced motion support
- Focus trap in modals

## 🌍 Internationalization

Currently supports:
- **Spanish** (es) - Default
- **English** (en)

### Adding New Languages

1. Create translation file: `src/locales/[lang]/common.json`
2. Import in `I18nProvider.tsx`
3. Add language option to UI

## 🔧 Configuration

### Environment Variables
No environment variables required for basic operation. MSW handles all API mocking.

### Customization

- **Theme Colors**: Modify `tailwind.config.js`
- **Validation Rules**: Update schemas in `src/features/kyb/schemas/`
- **Mock Responses**: Modify `src/mocks/handlers.ts`
- **Translations**: Update files in `src/locales/`

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Static Host
The built files in `dist/` can be deployed to any static hosting service:
- Netlify
- Vercel  
- GitHub Pages
- AWS S3 + CloudFront

### MSW in Production
MSW is automatically disabled in production builds. Replace mock API calls with real backend endpoints.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### Development Guidelines
- Follow existing code style
- Add tests for new features
- Update documentation
- Ensure accessibility compliance
- Test in multiple browsers

## 📄 License

This project is licensed under the MIT License.

## 🔍 Additional Notes

### Performance Optimizations
- Code splitting by route and step
- Lazy loading of components
- Web Workers for file processing
- Debounced auto-save
- Optimized re-renders with React.memo

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Known Issues
- File hashing requires modern browser with Web Worker support
- Some older browsers may need polyfills for Web APIs

### Future Enhancements
- Integration with real backend APIs
- Advanced document OCR processing
- Biometric verification
- Multi-language document templates
- Advanced audit logging