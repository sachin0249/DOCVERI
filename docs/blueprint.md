# **App Name**: Trust Navigator

## Core Features:

- Content Analysis: Analyzes WhatsApp group links, descriptions, websites, emails, and social media profiles to determine safety and trustworthiness.
- Web Context Gathering: Uses DuckDuckGo Search to gather relevant web context for analysis and scoring. This will be passed to the LLM as a tool.
- Rule-Based Blacklist Detection: Checks against known blacklists to identify potentially harmful content or sources.
- Digital Trust Score: Calculates a Digital Trust Score (0-100) based on analysis and blacklist checks. Includes various criteria for weighting positive and negative signals.
- Summary Generation: Generates a concise summary of the analyzed content, highlighting key points relevant to safety and trustworthiness.
- Safety Decision Output: Provides a clear 'Safe' or 'Not Safe' decision based on the analysis.
- JSON Export: Allows users to download analysis results as a JSON file for record-keeping or further analysis.

## Style Guidelines:

- Primary color: A muted blue (#6699CC), evoking trust and security.
- Background color: Very light gray (#F0F0F0), creating a clean and professional backdrop.
- Accent color: A contrasting warm orange (#FFB366) to highlight key actions and scores.
- Body and headline font: 'Inter' sans-serif for clear and modern readability.
- Use simple, line-based icons to represent different categories of analysis (e.g., link, email, social media).
- A clean, single-column layout for easy content scanning and analysis result viewing.
- Subtle animations to indicate loading or processing states.