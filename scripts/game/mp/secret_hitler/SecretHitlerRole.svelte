<script lang="ts">
import type { SecretRole } from './SecretHitlerGame.svelte'

interface Props {
  role: SecretRole
  compact?: boolean
  outline?: boolean
}

const { role, compact, outline }: Props = $props()

const roleName = $derived(roleNames[role])
const text = $derived(compact ? roleName[0] : roleName)
</script>

<script module>
export const roleNames = ['Unknown', 'Liberal', 'Fascist', 'Hitler']
export const roleColor = ['secondary', 'primary', 'danger', 'dark']
</script>

<span class="badge text-bg-{outline ? 'outline-' : ''}{roleColor[role]}">{text}</span>
