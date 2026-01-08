// Style DNA: anchors (repeated in all prompts) + compositions (varied)

export interface StyleDNA {
  anchors: string[]      // Core style markers - repeated in every prompt
  compositions: string[] // Scene/composition variations
  modifiers: string[]    // Optional style modifiers
}

export const STYLE_DNA: Record<string, StyleDNA> = {
  anime: {
    anchors: ['anime style', 'cel shading', 'clean linework', 'vibrant colors'],
    compositions: [
      'single character portrait, expressive eyes, dynamic pose',
      'action scene, motion blur, energy effects',
      'group shot, character interaction, emotional moment',
      'close-up face, detailed expression, soft lighting',
      'wide shot, detailed background, atmospheric'
    ],
    modifiers: ['high detail', 'professional illustration', 'trending on pixiv']
  },
  
  ghibli: {
    anchors: ['studio ghibli style', 'hand-painted', 'soft watercolor', 'whimsical', 'dreamy atmosphere'],
    compositions: [
      'character in nature, peaceful moment, dappled sunlight',
      'magical creature, friendly expression, lush environment',
      'flying scene, clouds, sense of wonder',
      'cozy interior, warm lighting, detailed props',
      'landscape vista, rolling hills, dramatic sky'
    ],
    modifiers: ['hayao miyazaki style', 'nostalgic', 'gentle mood']
  },
  
  cartoon: {
    anchors: ['cartoon style', 'bold outlines', 'flat colors', 'exaggerated features', 'playful'],
    compositions: [
      'character with big expression, comedic pose',
      'action scene, squash and stretch, dynamic',
      'group of characters, varied personalities',
      'character reaction shot, over-the-top emotion',
      'scene with visual gag, funny situation'
    ],
    modifiers: ['modern animation', 'appealing design', 'clean shapes']
  },
  
  pixar: {
    anchors: ['pixar style', '3d render', 'subsurface scattering', 'soft lighting', 'appealing character design'],
    compositions: [
      'character portrait, expressive eyes, warm smile',
      'emotional moment, touching scene, cinematic lighting',
      'action pose, dynamic angle, motion blur',
      'character group, varied body types, personality',
      'environment shot, detailed textures, volumetric lighting'
    ],
    modifiers: ['octane render', 'unreal engine', 'highly detailed', '8k']
  },
  
  dreamworks: {
    anchors: ['dreamworks style', '3d animation', 'stylized proportions', 'dynamic poses', 'expressive'],
    compositions: [
      'hero pose, confident expression, dramatic lighting',
      'comedy moment, exaggerated reaction, funny angle',
      'action sequence, dynamic camera, motion effects',
      'villain character, menacing presence, dramatic shadows',
      'ensemble cast, varied characters, group dynamic'
    ],
    modifiers: ['cinematic', 'high quality 3d', 'professional animation']
  },
  
  cyberpunk: {
    anchors: ['cyberpunk', 'neon lights', 'rain-slicked streets', 'high tech low life', 'dystopian'],
    compositions: [
      'street scene, neon signs, holographic ads, night',
      'character with cybernetic implants, tech wear, urban',
      'aerial city view, flying vehicles, mega structures',
      'underground club, laser lights, crowded, smoky',
      'hacker scene, multiple screens, data visualization'
    ],
    modifiers: ['blade runner style', 'cinematic lighting', 'atmospheric', 'moody']
  },
  
  'sci-fi': {
    anchors: ['science fiction', 'futuristic', 'advanced technology', 'sleek design', 'cosmic'],
    compositions: [
      'spaceship interior, holographic displays, crew',
      'alien planet landscape, strange flora, two suns',
      'space station, earth view, astronaut',
      'futuristic city, clean architecture, flying cars',
      'first contact scene, alien species, diplomatic'
    ],
    modifiers: ['concept art', 'matte painting', 'epic scale', 'detailed']
  },
  
  fantasy: {
    anchors: ['fantasy art', 'magical', 'epic', 'mythical', 'enchanted'],
    compositions: [
      'warrior character, ornate armor, magical weapon',
      'dragon scene, epic scale, fire and smoke',
      'enchanted forest, glowing elements, mystical creatures',
      'castle on cliff, dramatic sky, fantasy architecture',
      'wizard casting spell, magical effects, ancient library'
    ],
    modifiers: ['highly detailed', 'oil painting style', 'dramatic lighting', 'artstation']
  },
  
  photo: {
    anchors: ['photorealistic', 'professional photography', 'natural lighting', 'high resolution', 'sharp focus'],
    compositions: [
      'portrait, shallow depth of field, catchlights',
      'landscape, golden hour, dramatic clouds',
      'street photography, candid moment, urban life',
      'product shot, studio lighting, clean background',
      'architectural, leading lines, symmetry'
    ],
    modifiers: ['shot on Canon EOS R5', '85mm lens', 'f/1.4', 'RAW photo']
  },
  
  'brand-smm': {
    anchors: ['commercial photography', 'clean aesthetic', 'professional', 'brand-friendly', 'modern'],
    compositions: [
      'lifestyle shot, authentic moment, natural light',
      'flat lay, organized layout, branded elements',
      'team photo, diverse group, office environment',
      'product in use, real context, aspirational',
      'behind the scenes, work process, candid'
    ],
    modifiers: ['instagram aesthetic', 'high quality', 'editorial style']
  },
  
  voxel: {
    anchors: ['voxel art', '3d pixels', 'blocky style', 'isometric', 'colorful'],
    compositions: [
      'character design, cubic proportions, cute style',
      'environment diorama, miniature world, detailed',
      'vehicle or mech, modular design, technical',
      'building or structure, architectural, layered',
      'scene with multiple elements, story telling'
    ],
    modifiers: ['magicavoxel', 'game art style', 'clean render']
  },
  
  'low-poly': {
    anchors: ['low poly', 'geometric', 'faceted', 'minimalist 3d', 'angular'],
    compositions: [
      'character portrait, simple shapes, flat shading',
      'landscape scene, mountains, geometric trees',
      'animal design, stylized anatomy, clean topology',
      'abstract composition, floating shapes, gradients',
      'architecture, clean lines, modern aesthetic'
    ],
    modifiers: ['blender render', 'pastel colors', 'soft shadows', 'ambient occlusion']
  }
}

// Universal negative prompt for all styles
export const NEGATIVE_PROMPT = 'no text, no logos, no watermark, no signature, no readable UI, no blurry, no low quality, no distorted, no deformed, no bad anatomy, no extra limbs'

// Get style DNA with fallback
export function getStyleDNA(style: string): StyleDNA {
  return STYLE_DNA[style] || STYLE_DNA['fantasy'] // Default to fantasy if style not found
}
