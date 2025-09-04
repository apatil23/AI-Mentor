# Overview

AI Missing Mentor is an AI-powered educational platform that provides personalized project-based learning experiences. The application helps users discover coding projects tailored to their skill level through skill assessments and AI-driven recommendations. Built as a full-stack web application with React frontend and Express backend, it features user authentication, project management, progress tracking, and an AI recommendation engine powered by OpenAI's GPT model.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and API data fetching
- **UI Components**: Shadcn/UI component library built on Radix UI primitives with Tailwind CSS for styling
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Design System**: Custom design tokens with CSS variables for theming, supporting light/dark modes

## Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Data Storage**: Dual storage approach - in-memory storage for development and PostgreSQL for production
- **Database Provider**: Neon serverless PostgreSQL for cloud database hosting
- **API Design**: RESTful endpoints with JSON request/response format

## Authentication & Authorization
- **Authentication**: Simple email/password authentication stored in user table
- **Session Management**: Basic session handling without external auth providers
- **User Management**: User registration, login, and profile management with skill level tracking

## AI Integration
- **Recommendation Engine**: OpenAI GPT-5 integration for generating personalized project recommendations
- **Skill Assessment**: AI-powered assessment system that evaluates user programming skills
- **Personalization**: Machine learning approach to match users with appropriate projects based on skill level and learning goals

## Data Models
- **Users**: Profile information, skill levels, learning goals, and assessment completion status
- **Projects**: Curated coding projects with difficulty levels, skill requirements, and learning objectives
- **User Projects**: Junction table tracking user progress on specific projects with status and completion tracking
- **Skill Assessments**: User skill evaluations across different programming domains
- **Recommendations**: AI-generated project suggestions with match scores and reasoning

# External Dependencies

## Core Infrastructure
- **Database**: Neon PostgreSQL serverless database with connection pooling
- **AI Service**: OpenAI API (GPT-5 model) for recommendation generation and skill assessment
- **Build Tools**: Vite for frontend bundling and development server
- **Type Safety**: TypeScript across the entire stack with strict type checking

## UI & Styling
- **Component Library**: Radix UI primitives for accessible, unstyled components
- **Styling**: Tailwind CSS with custom design system and CSS variables
- **Icons**: Font Awesome for iconography throughout the application
- **Fonts**: Google Fonts integration (Inter, DM Sans, Fira Code, Architects Daughter)

## Development & Deployment
- **Runtime**: Node.js with ES modules support
- **Package Management**: NPM with lockfile for dependency management
- **Database Migrations**: Drizzle Kit for schema management and migrations
- **Development Environment**: Replit-specific plugins for enhanced development experience

## API & Data Management
- **HTTP Client**: Native fetch API with custom error handling and authentication
- **Data Fetching**: TanStack Query for caching, synchronization, and background updates
- **Validation**: Zod for runtime type validation and schema generation
- **Date Handling**: date-fns for date manipulation and formatting utilities