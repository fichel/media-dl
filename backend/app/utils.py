import re


def extract_shortcode(url: str) -> str | None:
    """Extract the shortcode from an Instagram post/reel URL."""
    patterns = [
        r"instagram\.com/(?:.+?/)?p/([A-Za-z0-9_-]+)",
        r"instagram\.com/(?:.+?/)?reel/([A-Za-z0-9_-]+)",
        r"instagram\.com/(?:.+?/)?reels/([A-Za-z0-9_-]+)",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    return None
