<script>
  /** @type {{ label: string, min: number, max: number, step?: number, value: number }} */
  let { label, min, max, step = 1, value } = $props();
</script>

<label class="ds-demo__slider"
  ><span>{label}</span><input type="range" {min} {max} {step} {value} /><output>{value}</output></label
>
