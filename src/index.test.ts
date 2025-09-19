// @ts-nocheck
import { rehypeVideo } from "./index";
import { visit } from "unist-util-visit";

describe("rehypeVideoImages", () => {
  it("transforms images with video extensions to video elements", () => {
    // Create a mock AST with an image node with video extension
    const tree = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "img",
          properties: {
            src: "video.mp4",
            alt: "Video description",
          },
          children: [],
        },
      ],
    };

    const transformer = rehypeVideo();
    transformer(tree);

    let videoFound = false;
    visit(tree, "element", (node) => {
      if (node.tagName === "video") {
        videoFound = true;
        expect(node.properties.src).toBe("video.mp4");
        expect(node.properties.controls).toBe(true);
        expect(node.properties.muted).toBe(true);
        expect(node.properties["aria-label"]).toBe("Video description");
      }
    });

    expect(videoFound).toBe(true);
  });

  it("supports different video file extensions", () => {
    const treeWebm = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "img",
          properties: {
            src: "video.webm",
            alt: "WebM Video",
          },
          children: [],
        },
      ],
    };

    const transformerWebm = rehypeVideo();
    transformerWebm(treeWebm);

    let webmFound = false;
    visit(treeWebm, "element", (node) => {
      if (node.tagName === "video" && node.properties.src === "video.webm") {
        webmFound = true;
      }
    });
    expect(webmFound).toBe(true);

    const treeMov = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "img",
          properties: {
            src: "video.mov",
            alt: "MOV Video",
          },
          children: [],
        },
      ],
    };

    const transformerMov = rehypeVideo();
    transformerMov(treeMov);

    let movFound = false;
    visit(treeMov, "element", (node) => {
      if (node.tagName === "video" && node.properties.src === "video.mov") {
        movFound = true;
      }
    });
    expect(movFound).toBe(true);
  });

  it("does not transform regular images", () => {
    // Create a mock AST with a regular image node
    const tree = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "img",
          properties: {
            src: "image.png",
            alt: "Regular image",
          },
          children: [],
        },
      ],
    };

    const transformer = rehypeVideo();
    transformer(tree);

    let imgFound = false;
    visit(tree, "element", (node) => {
      if (node.tagName === "img") {
        imgFound = true;
        expect(node.properties.src).toBe("image.png");
      }
      expect(node.tagName).not.toBe("video");
    });

    expect(imgFound).toBe(true);
  });

  it("handles multiple videos and images in the same document", () => {
    // Create a mock AST with multiple images
    const tree = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "img",
          properties: {
            src: "video1.mp4",
            alt: "Video 1",
          },
          children: [],
        },
        {
          type: "element",
          tagName: "img",
          properties: {
            src: "image1.png",
            alt: "Image 1",
          },
          children: [],
        },
        {
          type: "element",
          tagName: "img",
          properties: {
            src: "video2.webm",
            alt: "Video 2",
          },
          children: [],
        },
      ],
    };

    const transformer = rehypeVideo();
    transformer(tree);

    let videoCount = 0;
    let imageCount = 0;

    visit(tree, "element", (node) => {
      if (node.tagName === "video") {
        videoCount++;
        expect(
          ["video1.mp4", "video2.webm"].includes(node.properties.src)
        ).toBe(true);
      }
      if (node.tagName === "img") {
        imageCount++;
        expect(node.properties.src).toBe("image1.png");
      }
    });

    expect(videoCount).toBe(2);
    expect(imageCount).toBe(1);
  });

  describe("with custom options", () => {
    it("respects custom extensions", () => {
      const tree = {
        type: "root",
        children: [
          {
            type: "element",
            tagName: "img",
            properties: {
              src: "video.mp4",
              alt: "MP4 Video",
            },
            children: [],
          },
          {
            type: "element",
            tagName: "img",
            properties: {
              src: "video.avi",
              alt: "AVI Video",
            },
            children: [],
          },
        ],
      };

      const transformer = rehypeVideo({ extensions: ["avi"] });
      transformer(tree);

      let mp4Found = false;
      let aviFound = false;

      visit(tree, "element", (node) => {
        if (node.tagName === "video" && node.properties.src === "video.avi") {
          aviFound = true;
        }
        if (node.tagName === "img" && node.properties.src === "video.mp4") {
          mp4Found = true;
        }
      });

      expect(aviFound).toBe(true);
      expect(mp4Found).toBe(true);
    });

    it("respects controls option", () => {
      const tree = {
        type: "root",
        children: [
          {
            type: "element",
            tagName: "img",
            properties: {
              src: "video.mp4",
              alt: "Video",
            },
            children: [],
          },
        ],
      };

      const transformer = rehypeVideo({ controls: false });
      transformer(tree);

      let videoFound = false;
      visit(tree, "element", (node) => {
        if (node.tagName === "video") {
          videoFound = true;
          expect(node.properties.controls).toBeUndefined();
        }
      });

      expect(videoFound).toBe(true);
    });

    it("respects muted option", () => {
      const tree = {
        type: "root",
        children: [
          {
            type: "element",
            tagName: "img",
            properties: {
              src: "video.mp4",
              alt: "Video",
            },
            children: [],
          },
        ],
      };

      const transformer = rehypeVideo({ muted: false });
      transformer(tree);

      let videoFound = false;
      visit(tree, "element", (node) => {
        if (node.tagName === "video") {
          videoFound = true;
          expect(node.properties.muted).toBeUndefined();
        }
      });

      expect(videoFound).toBe(true);
    });

    it("respects style option", () => {
      const tree = {
        type: "root",
        children: [
          {
            type: "element",
            tagName: "img",
            properties: {
              src: "video.mp4",
              alt: "Video",
            },
            children: [],
          },
        ],
      };

      const customStyle = "width: 50%; max-height: 300px;";
      const transformer = rehypeVideo({ style: customStyle });
      transformer(tree);

      let videoFound = false;
      visit(tree, "element", (node) => {
        if (node.tagName === "video") {
          videoFound = true;
          expect(node.properties.style).toBe(customStyle);
        }
      });

      expect(videoFound).toBe(true);
    });

    it("respects useAltAsAriaLabel option", () => {
      const tree = {
        type: "root",
        children: [
          {
            type: "element",
            tagName: "img",
            properties: {
              src: "video.mp4",
              alt: "Video description",
            },
            children: [],
          },
        ],
      };

      const transformer = rehypeVideo({ useAltAsAriaLabel: false });
      transformer(tree);

      let videoFound = false;
      visit(tree, "element", (node) => {
        if (node.tagName === "video") {
          videoFound = true;
          expect(node.properties["aria-label"]).toBeUndefined();
        }
      });

      expect(videoFound).toBe(true);
    });
  });
});
