# Document Verification Application

## Overview

This is a government-focused document verification application designed for official document processing, specifically targeting temporary residence permits and family reunification services in Moldova. The application provides a multi-step workflow where users select services, answer questions, and scan/upload required documents. The system emphasizes clarity, trust, and accessibility through a clean, government-utility design approach with support for multilingual interfaces (Romanian, Russian, English).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework Choice**: React with TypeScript
- **Rationale**: Provides type safety and component reusability for a utility-focused application
- **Router**: Wouter (lightweight client-side routing)
- **State Management**: React Query (@tanstack/react-query) for server state and local component state for UI state
- **Pros**: Lightweight, minimal bundle size, excellent for forms-heavy applications
- **Cons**: Manual state management for complex flows

**UI Component System**: Shadcn/ui with Radix UI primitives
- **Rationale**: Pre-built accessible components following government design principles
- **Styling**: Tailwind CSS with custom design tokens for government aesthetic
- **Design System**: "New York" style variant focused on clarity and professionalism
- **Color Scheme**: Teal-blue primary (186 75% 45%) for trust and official appearance
- **Typography**: Inter and Roboto fonts for multilingual support (Cyrillic/Romanian characters)

**Multi-Page Flow Architecture**:
1. Service Selection (`/`) - Initial landing with service cards
2. Questions Page (`/questions`) - Dynamic form inputs for user information (saves to localStorage: answer1, answer2)
3. Document Scanning (`/scanning`) - Document upload with drag-and-drop/click support and automatic OCR processing
4. Results Page (`/results`) - OCR results viewer with formatted and raw text display
5. Verification Page (`/verification`) - MRZ parsing and document verification checks (saves check1result1, check2result1)
6. Final Results Page (`/final-results`) - Display verification results with email sending option and close functionality

### Backend Architecture

**Server Framework**: Express.js
- **Rationale**: Minimal, well-understood framework suitable for document processing workflows
- **File Structure**: Centralized routes in `server/routes.ts`, separated storage layer
- **API Design**: RESTful endpoints with form-data support for file uploads

**File Upload System**: Multer middleware
- **Storage**: Disk storage in multiple directories:
  - `uploads/ABBYY_Passport1` - Uploaded document images
  - `uploads/ABBYY_Passport2` - OCR text results
  - `uploads/ABBYY_Passport3` - Final verification results
- **Validation**: 
  - 10MB file size limit per document
  - Image files only (JPEG, PNG, GIF, WebP)
  - MIME type validation via fileFilter
- **File Naming**: Timestamp-based unique identifiers to prevent collisions
- **Upload Methods**: Drag-and-drop and click-to-upload
- **Rationale**: Simple, reliable file handling for document verification workflows

**OCR Processing**: OpenAI Vision API integration
- **Model**: GPT-4.1-mini for text extraction from uploaded documents
- **Integration**: Replit AI Integrations (no API key required, billed to Replit credits)
- **Processing Flow**:
  1. File uploaded to `uploads/ABBYY_Passport1`
  2. Background OCR process triggered automatically
  3. Image converted to base64 and sent to OpenAI
  4. Extracted text saved to `uploads/ABBYY_Passport2/{filename}.txt`
- **Validation**: Minimum file size 1 KB (smaller files skipped with warning)
- **Error Handling**: OCR errors logged and saved to text files with error messages
- **Environment Variables**: 
  - AI_INTEGRATIONS_OPENAI_BASE_URL (auto-configured)
  - AI_INTEGRATIONS_OPENAI_API_KEY (auto-configured)

**Session Management**: In-memory storage pattern with extensible IStorage interface
- **Current Implementation**: MemStorage class for development
- **Design Pattern**: Repository pattern allowing easy swap to database-backed storage
- **User Management**: Basic user schema with username/password fields

### Data Storage Solutions

**Database ORM**: Drizzle ORM
- **Rationale**: Type-safe SQL with minimal overhead, ideal for PostgreSQL integration
- **Schema Location**: `shared/schema.ts` for isomorphic use
- **Migration Strategy**: `drizzle-kit push` for schema synchronization
- **Dialect**: PostgreSQL configured via `@neondatabase/serverless`

**Schema Design**:
- Users table: Basic authentication structure (id, username, password)
- **Extensibility**: Schema structured to support additional document verification tables

**Note**: The application is configured for PostgreSQL but can be adapted to other SQL databases supported by Drizzle ORM.

### External Dependencies

**UI Component Libraries**:
- **Radix UI**: Comprehensive primitive components (@radix-ui/react-*) for accessibility compliance
- **Lucide React**: Icon system for consistent visual language
- **Class Variance Authority**: Type-safe component variants for design system consistency

**Form Handling**:
- **React Hook Form**: With @hookform/resolvers for validation
- **Zod**: Schema validation via drizzle-zod integration

**Database & Hosting**:
- **Neon Database**: Serverless PostgreSQL provider (@neondatabase/serverless)
- **Connection**: Environment variable-based DATABASE_URL configuration

**Development Tools**:
- **Vite**: Build tool and dev server with HMR support
- **Replit Plugins**: Runtime error overlay, cartographer, dev banner for development experience
- **TSX**: TypeScript execution for development server

**Build & Deployment**:
- **esbuild**: Server-side bundling for production
- **Process**: Vite builds client, esbuild bundles server with external packages

**File Processing**:
- **Multer**: Multipart form-data handling for document uploads
- **Type Definitions**: @types/multer for TypeScript support
- **OpenAI SDK**: For OCR text extraction from document images

**Session Storage**:
- **connect-pg-simple**: PostgreSQL session store (configured but not actively implemented in current routes)

## API Endpoints

### File Upload
- **POST /api/upload/:documentId** - Upload document for OCR processing
  - Accepts: multipart/form-data with "file" field
  - Validation: Images only (JPEG, PNG, GIF, WebP), max 10MB, min 1KB
  - Returns: Upload confirmation with file metadata
  - Side Effect: Triggers async OCR processing

### OCR Results Retrieval
- **GET /api/ocr-results** - List all OCR result files
  - Returns: Array of { filename, basename } objects
  
- **GET /api/ocr-results/:filename** - Get specific OCR result content
  - Security: Path traversal protection with filename validation
  - Returns: { filename, content, exists } object
  - Error handling: 400 for invalid filenames, 404 for missing files, 403 for access denied

### OCR Processing Management
- **POST /api/process-pending-files** - Process all pending files in upload directory
  - Identifies files in ABBYY_Passport1 not yet processed
  - Triggers OCR for each pending file
  - Returns: Processing status for each file

### Final Results Generation
- **POST /api/generate-final-results** - Generate final verification results file
  - Body: { check1result1, check2result1 }
  - Creates text file in /uploads/ABBYY_Passport3/
  - File format: Structured text with verification results
  - Returns: { message, filename }

- **GET /api/final-results** - Retrieve latest final results file
  - Returns: { filename, content }
  - Returns 404 if no files exist

### Data Cleanup
- **DELETE /api/clear-data** - Clear all uploaded files and results
  - Deletes all files from /uploads/ABBYY_Passport1/
  - Deletes all files from /uploads/ABBYY_Passport2/
  - Deletes all files from /uploads/ABBYY_Passport3/
  - Returns: Number of deleted files
  - Frontend integrations:
    - Results page "Delete" button clears localStorage (answer1, answer2, check1result1, check2result1)
    - Final Results page "Закрыть" button clears all localStorage and returns to home

## MRZ Parsing and Verification

### MRZ (Machine-Readable Zone) Structure
The application parses passport MRZ according to ICAO Document 9303 standards:

**Line 1 (variable length):**
- Starts with "P" (passport document type)
- Contains at least one "<" character
- Position 6 to first "<<": Surname
- Remaining: Given names

**Line 2 (44 characters):**
- Positions 1-9: Passport number
- Positions 10-12: Nationality code
- Positions 13-19: Date of birth (YYMMDD)
- Position 20: Sex
- Positions 21-26: Expiry date (YYMMDD)
- Position 27: Check digit

### Verification Checks
1. **Surname Verification**: Compares user input (answer1) with surname from MRZ
2. **Document Validity**: Compares expiry date from MRZ with current system date

### Data Flow
1. User enters surname on Questions page → saved to localStorage as `answer1`
2. Document uploaded and processed via OCR → text saved to ABBYY_Passport2
3. Verification page reads OCR results → parses MRZ
4. Extracts surname and expiry date → performs validation checks
5. Displays results with visual indicators (✓ or ✗)