import { defineConfig, type Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// The archive can be carried as one file. The hosted edition serves the
// soundtrack on demand and keeps conventional icons at the project root.
function inlineIcon():Plugin{
  return {
    name:'archive-icon',
    apply:'build',
    transformIndexHtml:{
      order:'pre',
      handler(html){
        const svg=readFileSync('public/favicon.svg').toString('base64')
        return html.replace(/<link rel="(?:icon|apple-touch-icon|manifest|alternate)"[^>]*>\s*/g,'')
          .replace('</head>','<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,'+svg+'"/></head>')
      }
    }
  }
}

export default defineConfig(({mode})=>{
  const hosted=mode==='pages'
  return {
    base:'./',
    plugins:[react(),...(hosted?[]:[inlineIcon()]),viteSingleFile({useRecommendedBuildConfig:!hosted})],
    build:{
      outDir:hosted?'docs':'dist',
      copyPublicDir:hosted,
      assetsDir:'',
      assetsInlineLimit:(file:string)=>!hosted||!file.endsWith('.mp3'),
      cssCodeSplit:false,
      chunkSizeWarningLimit:6000,
      target:'es2022',minify:'esbuild',sourcemap:false,
      rollupOptions:{output:{inlineDynamicImports:true,assetFileNames:(asset)=>asset.names[0]?.endsWith('.mp3')?'music/[name]-[hash][extname]':'[name]-[hash][extname]'}}
    }
  }
})
