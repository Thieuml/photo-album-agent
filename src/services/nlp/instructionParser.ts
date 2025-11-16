/**
 * Natural Language Processing - Instruction Parser
 * Parses user instructions and extracts structured preferences
 */

import { ParsedPreferences } from '../../types/models';

export class InstructionParser {
  /**
   * Parse natural language instructions into structured preferences
   */
  async parseInstructions(instructions: string): Promise<ParsedPreferences> {
    const lowerInstructions = instructions.toLowerCase();

    // Extract all preference types
    const context = this.extractContext(lowerInstructions);
    const aesthetic = this.extractAestheticStyle(lowerInstructions);
    const layouts = this.extractLayoutPreferences(lowerInstructions);
    const content = this.extractContentRequirements(lowerInstructions);
    const organization = this.extractOrganizationPreferences(lowerInstructions);
    const narrative = this.extractNarrativePreferences(lowerInstructions);
    const quality = this.extractQualityPreferences(lowerInstructions);

    return {
      context,
      aesthetic,
      layouts,
      content,
      organization,
      narrative,
      quality,
    };
  }

  private extractContext(instructions: string): ParsedPreferences['context'] {
    const context: ParsedPreferences['context'] = {};

    // Extract album type
    const albumTypePatterns = [
      { pattern: /roadtrip|road trip/i, type: 'roadtrip' as const },
      { pattern: /vacation|holiday/i, type: 'vacation' as const },
      { pattern: /family yearbook|family album/i, type: 'family-yearbook' as const },
      { pattern: /baby'?s first year|baby first year/i, type: 'baby-first-year' as const },
      { pattern: /wedding/i, type: 'wedding' as const },
      { pattern: /weekend getaway|weekend trip/i, type: 'weekend-getaway' as const },
      { pattern: /festival/i, type: 'festival' as const },
      { pattern: /professional portfolio|portfolio/i, type: 'professional-portfolio' as const },
    ];

    for (const { pattern, type } of albumTypePatterns) {
      if (pattern.test(instructions)) {
        context.albumType = type;
        break;
      }
    }

    // Extract time period
    const timePatterns = [
      /(\d+)\s*(?:week|weeks|day|days|month|months)\s*(?:trip|vacation|journey)/i,
      /(\d+)\s*(?:week|weeks|day|days|month|months)/i,
    ];
    for (const pattern of timePatterns) {
      const match = instructions.match(pattern);
      if (match) {
        context.timePeriod = match[0];
        break;
      }
    }

    // Extract location
    const locationPatterns = [
      /(?:on|at|in|to)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g,
      /(?:island|city|country|place)\s+of\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
    ];
    for (const pattern of locationPatterns) {
      const matches = [...instructions.matchAll(pattern)];
      if (matches.length > 0) {
        context.location = matches[0][1];
        break;
      }
    }

    // Extract event type
    const eventPatterns = [
      /(trip|vacation|journey|wedding|birthday|anniversary|event)/i,
    ];
    for (const pattern of eventPatterns) {
      const match = instructions.match(pattern);
      if (match) {
        context.eventType = match[1];
        break;
      }
    }

    // Extract theme
    if (instructions.includes('trip') || instructions.includes('vacation')) {
      context.theme = 'travel';
    } else if (instructions.includes('wedding')) {
      context.theme = 'wedding';
    } else if (instructions.includes('family')) {
      context.theme = 'family';
    }

    return context;
  }

  private extractAestheticStyle(
    instructions: string
  ): ParsedPreferences['aesthetic'] {
    const aesthetic: ParsedPreferences['aesthetic'] = {};

    // Extract aesthetic style keywords
    const stylePatterns = [
      { pattern: /minimal|minimalist|clean|simple/i, style: 'minimal' as const },
      { pattern: /nostalgic|vintage|retro|old/i, style: 'nostalgic' as const },
      { pattern: /playful|fun|colorful|bright/i, style: 'playful' as const },
      { pattern: /elegant|sophisticated|refined|classy/i, style: 'elegant' as const },
      { pattern: /documentary|journalistic|real|authentic/i, style: 'documentary' as const },
      { pattern: /cinematic|cinema|movie|film/i, style: 'cinematic' as const },
      { pattern: /scrapbook|collage|mixed/i, style: 'scrapbook' as const },
    ];

    for (const { pattern, style } of stylePatterns) {
      if (pattern.test(instructions)) {
        aesthetic.style = style;
        break;
      }
    }

    // Extract color palette hints
    if (instructions.includes('warm') || instructions.includes('sunset')) {
      aesthetic.colorPalette = 'warm';
    } else if (instructions.includes('cool') || instructions.includes('blue')) {
      aesthetic.colorPalette = 'cool';
    } else if (instructions.includes('monochrome') || instructions.includes('black and white')) {
      aesthetic.colorPalette = 'monochrome';
    }

    // Extract mood
    if (instructions.includes('happy') || instructions.includes('joyful')) {
      aesthetic.mood = 'happy';
    } else if (instructions.includes('peaceful') || instructions.includes('calm')) {
      aesthetic.mood = 'peaceful';
    } else if (instructions.includes('energetic') || instructions.includes('dynamic')) {
      aesthetic.mood = 'energetic';
    }

    return aesthetic;
  }

  private extractLayoutPreferences(
    instructions: string
  ): ParsedPreferences['layouts'] {
    const layouts: ParsedPreferences['layouts'] = {};

    // Landscape layout preferences
    if (instructions.includes('full-bleed') || instructions.includes('full bleed')) {
      layouts.landscape = 'full-bleed';
    } else if (instructions.includes('big format') || instructions.includes('large format')) {
      layouts.landscape = 'large';
    } else if (instructions.includes('medium format')) {
      layouts.landscape = 'medium';
    } else if (instructions.includes('small format')) {
      layouts.landscape = 'small';
    }

    // People layout preferences
    if (instructions.includes('mosaic')) {
      layouts.people = 'mosaic';
    } else if (instructions.includes('patchwork') || instructions.includes('collage')) {
      layouts.people = 'patchwork';
    } else if (instructions.includes('grid')) {
      layouts.people = 'grid';
    } else if (instructions.includes('single')) {
      layouts.people = 'single';
    }

    // Portrait layout preferences
    if (instructions.includes('portrait') && instructions.includes('large')) {
      layouts.portrait = 'large';
    } else if (instructions.includes('portrait') && instructions.includes('medium')) {
      layouts.portrait = 'medium';
    } else if (instructions.includes('portrait')) {
      layouts.portrait = 'small';
    }

    // Food layout preferences
    if (instructions.includes('food') && instructions.includes('collage')) {
      layouts.food = 'collage';
    } else if (instructions.includes('food') && instructions.includes('grid')) {
      layouts.food = 'grid';
    } else if (instructions.includes('food')) {
      layouts.food = 'single';
    }

    // Architecture layout preferences
    if (instructions.includes('architecture') && instructions.includes('large')) {
      layouts.architecture = 'large';
    } else if (instructions.includes('architecture')) {
      layouts.architecture = 'grid';
    }

    // Action layout preferences
    if (instructions.includes('action') && instructions.includes('dynamic')) {
      layouts.action = 'dynamic';
    } else if (instructions.includes('action') && instructions.includes('grid')) {
      layouts.action = 'grid';
    } else if (instructions.includes('action')) {
      layouts.action = 'single';
    }

    // Pets layout preferences
    if (instructions.includes('pet') && instructions.includes('playful')) {
      layouts.pets = 'playful';
    } else if (instructions.includes('pet') && instructions.includes('grid')) {
      layouts.pets = 'grid';
    } else if (instructions.includes('pet')) {
      layouts.pets = 'single';
    }

    // Default layout
    if (instructions.includes('free-flow') || instructions.includes('free flow')) {
      layouts.default = 'free-flow';
    } else if (instructions.includes('grid layout')) {
      layouts.default = 'grid';
    } else {
      layouts.default = 'single';
    }

    return layouts;
  }

  private extractContentRequirements(
    instructions: string
  ): ParsedPreferences['content'] {
    const content: ParsedPreferences['content'] = {
      emphasis: {},
      requiredTypes: [],
      constraints: {
        includePeople: false,
      },
    };

    // Extract content emphasis
    const emphasisPatterns = [
      { pattern: /emphasize|highlight|focus on|more\s+(\w+)/i, level: 'high' as const },
      { pattern: /less\s+(\w+)|fewer\s+(\w+)|reduce\s+(\w+)/i, level: 'low' as const },
      { pattern: /exclude|no\s+(\w+)|without\s+(\w+)/i, level: 'exclude' as const },
    ];

    // Content types to detect
    const contentTypes = [
      'landscape', 'landscapes', 'scenic', 'scenery',
      'people', 'person', 'persons',
      'food', 'meal', 'meals', 'culinary',
      'architecture', 'building', 'buildings',
      'action', 'sports', 'movement',
      'portrait', 'portraits', 'selfie', 'selfies',
      'pet', 'pets', 'animal', 'animals',
      'kids', 'children', 'child',
    ];

    for (const type of contentTypes) {
      const typeLower = type.toLowerCase();
      if (instructions.includes(typeLower)) {
        // Check for emphasis keywords
        if (instructions.includes(`emphasize ${typeLower}`) || 
            instructions.includes(`highlight ${typeLower}`) ||
            instructions.includes(`more ${typeLower}`)) {
          content.emphasis[typeLower] = 'high';
        } else if (instructions.includes(`less ${typeLower}`) || 
                   instructions.includes(`fewer ${typeLower}`)) {
          content.emphasis[typeLower] = 'low';
        } else if (instructions.includes(`exclude ${typeLower}`) || 
                   instructions.includes(`no ${typeLower}`)) {
          content.emphasis[typeLower] = 'exclude';
        } else {
          content.emphasis[typeLower] = 'medium';
        }
      }
    }

    // Extract required types
    if (instructions.includes('landscape') || instructions.includes('scenic')) {
      content.requiredTypes.push('landscape');
    }
    if (instructions.includes('people') || instructions.includes('person')) {
      content.requiredTypes.push('people');
    }
    if (instructions.includes('kids') || instructions.includes('children')) {
      content.requiredTypes.push('kids');
    }
    if (instructions.includes('food') || instructions.includes('meal')) {
      content.requiredTypes.push('food');
    }
    if (instructions.includes('architecture') || instructions.includes('building')) {
      content.requiredTypes.push('architecture');
    }

    // Extract constraints
    const minPerLocationMatch = instructions.match(
      /at least (\d+) (?:photo|photos) (?:with|of) (?:my )?(\w+) (?:for|per|at) (?:each|every) (?:main )?place/i
    );
    if (minPerLocationMatch) {
      content.constraints.minPerLocation = parseInt(minPerLocationMatch[1], 10);
      const personType = minPerLocationMatch[2];
      if (personType && !content.constraints.specificPeople) {
        content.constraints.specificPeople = [personType];
      }
    } else if (instructions.includes('at least one') && instructions.includes('kids')) {
      content.constraints.minPerLocation = 1;
      if (!content.constraints.specificPeople) {
        content.constraints.specificPeople = ['kids'];
      }
    }

    const maxPerPageMatch = instructions.match(/(\d+) (?:photos?|pictures?) per page/i);
    if (maxPerPageMatch) {
      content.constraints.maxPerPage = parseInt(maxPerPageMatch[1], 10);
    }

    if (instructions.includes('include') && instructions.includes('people')) {
      content.constraints.includePeople = true;
    }

    // Extract specific people mentions
    const peopleMentions = instructions.match(/(?:my|the)\s+(\w+)/gi);
    if (peopleMentions) {
      const specificPeople: string[] = [];
      for (const mention of peopleMentions) {
        const person = mention.replace(/(?:my|the)\s+/i, '').trim();
        if (person && !specificPeople.includes(person)) {
          specificPeople.push(person);
        }
      }
      if (specificPeople.length > 0) {
        content.constraints.specificPeople = specificPeople;
      }
    }

    return content;
  }

  private extractOrganizationPreferences(
    instructions: string
  ): ParsedPreferences['organization'] {
    const organization: ParsedPreferences['organization'] = {
      method: 'chronological',
      order: 'ascending',
      enableChapters: false,
      chapterLabels: 'auto',
    };

    // Check for mixed organization
    if (instructions.includes('chronological') && instructions.includes('location')) {
      organization.method = 'mixed';
      organization.mixedConfig = {
        primary: instructions.indexOf('chronological') < instructions.indexOf('location') 
          ? 'chronological' 
          : 'location',
        secondary: instructions.indexOf('chronological') < instructions.indexOf('location')
          ? 'location'
          : 'chronological',
      };
      organization.enableChapters = true;
    } else if (instructions.includes('chronological') && instructions.includes('within')) {
      organization.method = 'mixed';
      organization.mixedConfig = {
        primary: 'location',
        secondary: 'chronological',
      };
      organization.enableChapters = true;
    } else if (instructions.includes('free-flow') || instructions.includes('free flow')) {
      organization.method = 'free-flow';
    } else if (instructions.includes('chronological') || instructions.includes('time order')) {
      organization.method = 'chronological';
    } else if (instructions.includes('by location') || instructions.includes('location')) {
      organization.method = 'location';
      organization.enableChapters = true;
    } else if (instructions.includes('by theme') || instructions.includes('theme')) {
      organization.method = 'theme';
      organization.enableChapters = true;
    } else if (instructions.includes('by event') || instructions.includes('event')) {
      organization.method = 'event';
      organization.enableChapters = true;
    }

    // Extract chapter label preferences
    if (instructions.includes('chapter') || instructions.includes('section')) {
      organization.enableChapters = true;
      if (instructions.includes('location') && instructions.includes('label')) {
        organization.chapterLabels = 'location';
      } else if (instructions.includes('date') && instructions.includes('label')) {
        organization.chapterLabels = 'date';
      } else if (instructions.includes('theme') && instructions.includes('label')) {
        organization.chapterLabels = 'theme';
      } else {
        organization.chapterLabels = 'auto';
      }
    }

    // Extract order
    if (instructions.includes('descending') || instructions.includes('reverse')) {
      organization.order = 'descending';
    }

    return organization;
  }

  private extractNarrativePreferences(
    instructions: string
  ): ParsedPreferences['narrative'] {
    const narrative: ParsedPreferences['narrative'] = {
      enableStorytelling: false,
    };

    // Check if storytelling is requested
    if (
      instructions.includes('story') ||
      instructions.includes('narrative') ||
      instructions.includes('journey') ||
      instructions.includes('tell a')
    ) {
      narrative.enableStorytelling = true;
    }

    // Extract narrative focus
    if (instructions.includes('candid')) {
      narrative.focus = 'candid';
    } else if (instructions.includes('highlight')) {
      narrative.focus = 'highlights';
    } else if (instructions.includes('journey')) {
      narrative.focus = 'journey';
    } else if (instructions.includes('relationship') || instructions.includes('people')) {
      narrative.focus = 'relationships';
    } else if (instructions.includes('place') || instructions.includes('location')) {
      narrative.focus = 'places';
    }

    // Extract structure
    if (instructions.includes('linear') || instructions.includes('chronological')) {
      narrative.structure = 'linear';
    } else if (instructions.includes('thematic') || instructions.includes('theme')) {
      narrative.structure = 'thematic';
    } else if (instructions.includes('free-flow') || instructions.includes('free flow')) {
      narrative.structure = 'free-flow';
    }

    // Extract transitions
    if (instructions.includes('smooth transition')) {
      narrative.transitions = 'smooth';
    } else if (instructions.includes('dramatic')) {
      narrative.transitions = 'dramatic';
    } else if (instructions.includes('minimal')) {
      narrative.transitions = 'minimal';
    }

    return narrative;
  }

  private extractQualityPreferences(
    instructions: string
  ): ParsedPreferences['quality'] {
    const quality: ParsedPreferences['quality'] = {
      threshold: 'medium',
      filterDuplicates: true,
      bestShotSelection: false,
      burstHandling: 'best-only' as const,
      allowOverrides: false,
    };

    // Extract quality threshold
    if (
      instructions.includes('beautiful') ||
      instructions.includes('best') ||
      instructions.includes('high quality') ||
      instructions.includes('only best')
    ) {
      quality.threshold = 'high';
      quality.bestShotSelection = true;
    } else if (instructions.includes('low quality') || instructions.includes('all photos')) {
      quality.threshold = 'low';
      quality.bestShotSelection = false;
    }

    // Extract duplicate handling
    if (instructions.includes('duplicates') || instructions.includes('remove duplicates')) {
      quality.filterDuplicates = true;
    } else if (instructions.includes('keep duplicates')) {
      quality.filterDuplicates = false;
    }

    // Extract burst handling
    if (instructions.includes('include more variations') || instructions.includes('all variations')) {
      quality.burstHandling = 'all';
      quality.allowOverrides = true;
    } else if (instructions.includes('representative')) {
      quality.burstHandling = 'representative';
    } else {
      quality.burstHandling = 'best-only';
    }

    // Check for override allowance
    if (instructions.includes('allow') && instructions.includes('override')) {
      quality.allowOverrides = true;
    }

    return quality;
  }
}
