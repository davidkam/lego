import os
from bricklink_py import Bricklink

# Initialize API session
bl = Bricklink(
    consumer_key=os.environ.get('CONSUMER_KEY'),
    consumer_secret=os.environ.get('CONSUMER_SECRET'),
    token=os.environ.get('TOKEN'),
    token_secret=os.environ.get('TOKEN_SECRET'),
)


print(bl.catalog_item.get_known_colors('PART','3024'));
