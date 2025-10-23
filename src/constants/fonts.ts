export type FontOption = {
  value: string;
  label: string;
  fontFamily: string;
  googleFontName: string; // The name used in Google Fonts URL
};

export const FONT_OPTIONS: FontOption[] = [
  { 
    value: 'system', 
    label: 'System (default)', 
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    googleFontName: '' 
  },
  { 
    value: 'be-vietnam-pro', 
    label: 'Be Vietnam Pro', 
    fontFamily: '"Be Vietnam Pro"',
    googleFontName: 'Be+Vietnam+Pro'
  },
  { 
    value: 'bitter', 
    label: 'Bitter', 
    fontFamily: 'Bitter',
    googleFontName: 'Bitter'
  },
  { 
    value: 'chakra-petch', 
    label: 'Chakra Petch', 
    fontFamily: '"Chakra Petch"',
    googleFontName: 'Chakra+Petch'
  },
  { 
    value: 'hahmlet', 
    label: 'Hahmlet', 
    fontFamily: 'Hahmlet',
    googleFontName: 'Hahmlet'
  },
  { 
    value: 'inconsolata', 
    label: 'Inconsolata', 
    fontFamily: 'Inconsolata',
    googleFontName: 'Inconsolata'
  },
  { 
    value: 'inter', 
    label: 'Inter', 
    fontFamily: 'Inter',
    googleFontName: 'Inter'
  },
  { 
    value: 'lato', 
    label: 'Lato', 
    fontFamily: 'Lato',
    googleFontName: 'Lato'
  },
  { 
    value: 'lora', 
    label: 'Lora', 
    fontFamily: 'Lora',
    googleFontName: 'Lora'
  },
  { 
    value: 'm-plus-1-code', 
    label: 'M PLUS 1 Code', 
    fontFamily: '"M PLUS 1 Code"',
    googleFontName: 'M+PLUS+1+Code'
  },
  { 
    value: 'montserrat', 
    label: 'Montserrat', 
    fontFamily: 'Montserrat',
    googleFontName: 'Montserrat'
  },
  { 
    value: 'noto-sans-jp', 
    label: 'Noto Sans JP', 
    fontFamily: '"Noto Sans JP"',
    googleFontName: 'Noto+Sans+JP'
  },
  { 
    value: 'noto-sans', 
    label: 'Noto Sans', 
    fontFamily: '"Noto Sans"',
    googleFontName: 'Noto+Sans'
  },
  { 
    value: 'noto-serif', 
    label: 'Noto Serif', 
    fontFamily: '"Noto Serif"',
    googleFontName: 'Noto+Serif'
  },
  { 
    value: 'nunito', 
    label: 'Nunito', 
    fontFamily: 'Nunito',
    googleFontName: 'Nunito'
  },
  { 
    value: 'open-sans', 
    label: 'Open Sans', 
    fontFamily: '"Open Sans"',
    googleFontName: 'Open+Sans'
  },
  { 
    value: 'pridi', 
    label: 'Pridi', 
    fontFamily: 'Pridi',
    googleFontName: 'Pridi'
  },
  { 
    value: 'pt-sans', 
    label: 'PT Sans', 
    fontFamily: '"PT Sans"',
    googleFontName: 'PT+Sans'
  },
  { 
    value: 'pt-serif', 
    label: 'PT Serif', 
    fontFamily: '"PT Serif"',
    googleFontName: 'PT+Serif'
  },
  { 
    value: 'raleway', 
    label: 'Raleway', 
    fontFamily: 'Raleway',
    googleFontName: 'Raleway'
  },
  { 
    value: 'roboto', 
    label: 'Roboto', 
    fontFamily: 'Roboto',
    googleFontName: 'Roboto'
  },
  { 
    value: 'roboto-slab', 
    label: 'Roboto Slab', 
    fontFamily: '"Roboto Slab"',
    googleFontName: 'Roboto+Slab'
  },
  { 
    value: 'source-sans-pro', 
    label: 'Source Sans Pro', 
    fontFamily: '"Source Sans Pro"',
    googleFontName: 'Source+Sans+Pro'
  },
  { 
    value: 'titillium-web', 
    label: 'Titillium Web', 
    fontFamily: '"Titillium Web"',
    googleFontName: 'Titillium+Web'
  },
  { 
    value: 'ubuntu-mono', 
    label: 'Ubuntu Mono', 
    fontFamily: '"Ubuntu Mono"',
    googleFontName: 'Ubuntu+Mono'
  },
  { 
    value: 'zen-maru-gothic', 
    label: 'Zen Maru Gothic', 
    fontFamily: '"Zen Maru Gothic"',
    googleFontName: 'Zen+Maru+Gothic'
  },
] as const; 