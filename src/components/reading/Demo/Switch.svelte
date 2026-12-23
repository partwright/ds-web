<script>
  /** @type {{ label: string, checked?: boolean }} */
  let { label, checked = false } = $props();
</script>

<label class="ds-demo__switch"><input type="checkbox" {checked} />{label}</label>
