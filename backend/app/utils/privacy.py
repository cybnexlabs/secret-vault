"""Privacy utilities for GDPR compliance."""

import ipaddress


def mask_ip_address(ip: str | None) -> str | None:
    """
    Mask IP address for privacy compliance (GDPR).

    IPv4: Mask last octet (e.g., 192.168.1.xxx -> 192.168.1.0)
    IPv6: Mask last 80 bits (e.g., 2001:db8::1 -> 2001:db8::)

    Args:
        ip: IP address string to mask

    Returns:
        Masked IP address or None if input is None
    """
    if not ip:
        return None

    try:
        ip_obj = ipaddress.ip_address(ip)

        if isinstance(ip_obj, ipaddress.IPv4Address):
            # Mask last octet for IPv4
            network = ipaddress.ip_network(f"{ip}/24", strict=False)
            return str(network.network_address)
        else:
            # Mask last 80 bits for IPv6 (keep first 48 bits)
            network = ipaddress.ip_network(f"{ip}/48", strict=False)
            return str(network.network_address)
    except ValueError:
        # If IP parsing fails, return None for privacy
        return None
