import type { Plugin } from "unified";
import type { Root } from "hast";
import { visit } from "unist-util-visit";

/**
 * Options for the rehypeVideoImages plugin
 */
export interface RehypeVideoOptions {
  /**
   * Array of video file extensions to transform (without the dot)
   * @default ["mp4", "mov", "webm"]
   */
  extensions?: string[];

  /**
   * Whether to add controls to video elements
   * @default true
   */
  controls?: boolean;

  /**
   * Whether to mute video elements by default
   * @default true
   */
  muted?: boolean;

  /**
   * Custom CSS style to apply to video elements
   * @default "max-height:640px; width: 100%;"
   */
  style?: string;

  /**
   * Whether to add aria-label from alt attribute
   * @default true
   */
  useAltAsAriaLabel?: boolean;
}

/**
 * Default options for the plugin
 */
const defaultOptions: RehypeVideoOptions = {
  extensions: ["mp4", "mov", "webm"],
  controls: true,
  muted: true,
  style: "max-height:640px; width: 100%;",
  useAltAsAriaLabel: true,
};

/**
 * Rehype plugin that transforms markdown images with video extensions into HTML video elements
 */
export const rehypeVideo: Plugin<[RehypeVideoOptions?], Root> = (
  options = {}
) => {
  // Merge options with defaults
  const opts = { ...defaultOptions, ...options };

  // Create regex pattern from extensions
  const extensionPattern = opts.extensions?.length
    ? new RegExp(`\\.(${opts.extensions.join("|")})$`, "i")
    : /\.(mp4|mov|webm)$/i;

  return (tree: Root) => {
    visit(tree, "element", (node, index, parent) => {
      // Look for img elements
      if (node.tagName === "img" && node.properties) {
        const src = node.properties.src as string;

        // Check if this is a video file
        if (src && extensionPattern.test(src)) {
          // Create video element properties
          const videoProperties: Record<string, any> = {
            src,
            controls: opts.controls,
            muted: opts.muted,
            style: opts.style,
            "aria-label": opts.useAltAsAriaLabel
              ? node.properties.alt
              : undefined,
          };

          // Create video element
          const videoElement = {
            type: "element" as const,
            tagName: "video",
            properties: videoProperties,
            children: [],
          };

          // Replace img with video
          if (parent && typeof index === "number") {
            parent.children[index] = videoElement;
          }
        }
      }
    });
  };
};

export default rehypeVideo;
