1. Visual Identity & Aesthetic (Design Language)
The frontend must mirror the high-end, futuristic feel of the reference image to establish authority and technological sophistication.

Color Palette:

Primary Background: Deep Obsidian/Near-Black (#050505 to #0A0A0B).

Accent Colors: Electric Purple (#8A2BE2), Cyber Blue (#00D1FF), and Vivid Magenta for interactive elements.

Semantic Colors: Crimson Red (High Risk), Amber (Suspicious), Emerald Green (Authentic).

Typography:

Headings: Bold, Sans-serif (e.g., Inter, Montserrat, or Lexend) with tight letter spacing.

Body: Highly readable, clean Sans-serif (e.g., Roboto or Open Sans).

Styling Elements:

Glassmorphism: Use semi-transparent cards with a subtle background blur (backdrop-filter: blur(10px)).

Glow Effects: Outer glows on buttons and active status indicators.

Gradients: Linear gradients (Purple to Blue) for primary Call-to-Action (CTA) buttons.

2. Layout Structure
2.1 Navigation Bar (Glassmorphic Top Bar)
Logo: Left-aligned "AI Detect" or "Forensix" logo with a neon pulse effect.

Menu Items: Home, About Us, User Guide, Pricing (centered).

Auth Actions: "Sign Up" and a high-contrast "Login" button (right-aligned).

2.2 Hero Section (The Landing Page)
Headline: Massive, high-impact typography: "Protect Your Truth Against Non-Humans."

Sub-headline: Explanatory text about the multi-media (Image, Video, Audio, Text) detection capabilities.

Primary CTA: Two-button cluster: [Analyze Now] (Gradient fill) and [Watch Demo] (Ghost button with purple border).

Visual Graphic: A large, 3D abstract sphere or wireframe mesh (similar to the reference) to represent AI processing.

2.3 Trusted By / Integration Bar
Monochrome (Greyscale) logos of partner organizations or supported technologies (e.g., Unity, Meta, Apple) displayed at 50% opacity.

3. Core Component Requirements
3.1 The Unified Upload Zone
Interface: A large "Drag & Drop" area with a dashed neon border.

States:

Default: Icon representation of Image, Video, Audio, and PDF.

Hover: Border changes color to Electric Purple.

Processing: A sleek, horizontal progress bar with a "Scanning..." percentage animation.

3.2 Detection Dashboard (User View)
Sidebar: Navigation for "My Scans," "History," "API Keys," and "Settings."

Result Cards: * Probability Meter: A semi-circular gauge showing the AI-generated percentage.

Status Badge: High-visibility tags (e.g., [HIGH RISK] in red).

3.3 The Explanation Panel (XAI)
Text Cards: A vertical list of bullet points explaining the findings (e.g., "Metadata Inconsistency detected").

Note: No heatmaps as per your request; purely textual/data-driven insights.

4. Interaction & Animation Requirements
Hover States: Subtle scaling (1.05x) and increased glow brightness for all cards and buttons.

Transitions: Smooth page transitions using Framer Motion or standard CSS transitions (300ms).

Loading State: A "Scanning" animation that mimics a digital beam passing over the file icon during analysis.

5. Technical Specifications (Frontend)
Framework: React.js or Next.js (for superior performance and SEO).

Styling: Tailwind CSS (for rapid development of the utility-first dark theme).

Icons: Lucide-React or Phosphor Icons for a modern, thin-stroke look.

Animations: Framer Motion for the futuristic UI movements.

Responsive Design: Mobile-first approach; the "3D sphere" should hide or scale down on mobile devices to maintain readability.

6. Accessibility & Performance
Contrast: Ensure neon text against black backgrounds meets WCAG AA standards for readability.

Speed: Optimize image assets (WebP format) and use lazy loading for dashboard history to ensure the "Cyberpunk" visuals don't slow down the UX.