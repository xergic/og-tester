const LOCAL_SUFFIXES = ['.localhost', '.local', '.internal', '.home.arpa']

function isPrivateIpv4(host: string): boolean {
  const parts = host.split('.').map(Number)
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part))) return false
  const [a = 0, b = 0] = parts
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  )
}

function isPrivateIpv6(host: string): boolean {
  return (
    host === '::' || host === '::1' || host.startsWith('::ffff:') || /^f[cd]|^fe[89ab]/.test(host)
  )
}

/** True for hosts a public server cannot reach: localhost, LAN names, private and loopback IPs. */
export function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  return (
    host === 'localhost' ||
    LOCAL_SUFFIXES.some((suffix) => host.endsWith(suffix)) ||
    isPrivateIpv4(host) ||
    (host.includes(':') && isPrivateIpv6(host))
  )
}
