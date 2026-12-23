<script>
  import { Door } from '../../components/index.js';

  /** @type {import('../../types.js').DoorDocument} */
  let { word, label } = $props();
</script>

<Door {word} {label} />
