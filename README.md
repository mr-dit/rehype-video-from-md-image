# npm - https://www.npmjs.com/package/rehype-video-from-md-image

# rehype-video-from-md-image

A rehype plugin that transforms Markdown images with video file extensions (.mp4, .mov, .webm) into HTML video elements.

## Installation

```bash
npm install rehype-video-from-md-image
# or
yarn add rehype-video-from-md-image
# or
pnpm add rehype-video-from-md-image
```

## Usage

```js
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { rehypeVideoImages } from 'rehype-video-from-md-image';

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeVideoImages)
  .use(rehypeStringify);

const markdown = `
# Video Example

![Video description](path/to/video.mp4)
`;

const result = await processor.process(markdown);
console.log(result.toString());
```

The result will contain HTML with a `<video>` element instead of an `<img>`:

```html
<h1>Video Example</h1>
<video src="path/to/video.mp4" controls muted style="max-height:640px; width: 100%;" aria-label="Video description"></video>
```

## Configuration

The plugin accepts a configuration object with the following options:

```js
rehypeVideoImages({
  // Array of video file extensions to transform (without the dot)
  extensions: ['mp4', 'mov', 'webm'],
  
  // Whether to add controls to video elements
  controls: true,
  
  // Whether to mute video elements by default
  muted: true,
  
  // Custom CSS style to apply to video elements
  style: 'max-height:640px; width: 100%;',
  
  // Whether to add aria-label from alt attribute
  useAltAsAriaLabel: true
})
```

### Examples

#### Custom video extensions

```js
// Only transform .avi files into video elements
rehypeVideoImages({
  extensions: ['avi']
})
```

#### Custom styling

```js
// Apply custom styling to video elements
rehypeVideoImages({
  style: 'width: 50%; max-height: 300px;'
})
```

#### Disable controls

```js
// Create video elements without controls
rehypeVideoImages({
  controls: false
})
```

## Integration with Astro

To use this plugin with Astro, you need to add it to your Astro configuration:

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import { rehypeVideoImages } from 'rehype-video-from-md-image';

export default defineConfig({
  markdown: {
    rehypePlugins: [
      // Use default options
      rehypeVideoImages,
      
      // Or with custom options
      [rehypeVideoImages, { 
        extensions: ['mp4', 'mov', 'avi'], 
        style: 'width: 100%; max-height: 500px;' 
      }]
    ],
  },
});
```

Then you can use it in your Markdown or MDX files:

```md
# My Video

![Cool video](./assets/video.mp4)
```

The video will be rendered as a video element in your Astro pages.

## License

MIT