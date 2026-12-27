<script module lang="ts">
  import type { MediaView, ThumbnailSize } from "@arcscord/discord-ui-core";

  export type ThumbnailProps = { media: MediaView; size?: ThumbnailSize | undefined };
</script>

<script lang="ts">
  import Media from "../media/Media.svelte";

  const { media, size = "large-responsive" }: ThumbnailProps = $props();
</script>

<div class={["dui-thumbnail", `dui-thumbnail-${size}`]}><Media {media} /></div>
