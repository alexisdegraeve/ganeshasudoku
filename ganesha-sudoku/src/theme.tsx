import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  theme: {
    tokens: {
      fonts: {
        heading: { value: "'Nunito', sans-serif" },
        body: { value: "'Nunito', sans-serif" },
      },
    },
  },
});

const system = createSystem(defaultConfig, config);

export default system;
