"""Shared rules for the public sitemap and its link checks."""
import re

# These pre-launch pages were deliberately left outside the public sitemap.
EXCLUDED = {'404', 'appointment', 'directors-desk', 'prayer-requests', 'recent-posts'}


def redirect_target(path, head):
    if '<title>Page moved | Shine Ministry</title>' not in head:
        return None
    match = re.search(r'location\.replace\("(/[a-z0-9-]+)"\+location\.search\+location\.hash\)', head)
    if not match or f'content="0;url={match[1]}"' not in head:
        raise ValueError(f'Invalid legacy redirect in {path.name}')
    return match[1]
