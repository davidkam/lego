import logging
import json
import time

from bs4 import BeautifulSoup
import cssutils
import pycurl_requests as requests

cssutils.log.setLevel(logging.ERROR)


class BricklinkPieceScraper:
    PROVIDER = "Bricklink"
    ID = "bricklink"
    DEBUG = False
    BASE_URL = "https://www.bricklink.com/v2/catalog/catalogitem.page"
    HEADERS = {
        "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 11_2_2) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/88.0.4324.192 Safari/537.36"
    }

    def __init__(self):
        self.data = []
        self.timestamp = round(time.time() * 1000)

    def scrape(self, search_string):
        url = f"{self.BASE_URL}{search_string}"
        response = self.get_contents(url, self.HEADERS)
        dom = self.to_dom(response)
        items = self.get_items(dom)
        for item in items:
            self.process_item(item)
        self.export_data()

    def get_contents(self, url, headers=None):
        try:
            r = requests.get(url, headers=headers)
        except Exception as e:
            print(f"Unable to get contents: {e}")
            raise
        return r.text

    def get_items(self, dom):
        try:
            items = (
                dom.find("table", class_="pciColorInfoTable")
                .find("td")
                .find_all("div", attrs={"style": "display:flex"})
            )
        except Exception as e:
            print(f"Unable to get items: {e}")
            raise
        return items

    def process_item(self, item):
        color_code = ""
        color_name = ""
        element = item.find("div", class_="pciColorTabListItem")
        if element and "style" in element.attrs:
            style = cssutils.parseStyle(element["style"])
            color_code = style["background-color"]

        color_name = item.find("a").text
        self.data.append(
            {
                "color_name": color_name,
                "color_code": color_code,
            }
        )

    def export_data(self):
        data = {
            "provider": self.PROVIDER,
            "id": self.ID,
            "timestamp": self.timestamp,
            "data": self.data,
        }
        with open(f"{self.ID}.json", "w") as file:
            json.dump(data, file, indent=4)


    @staticmethod
    def to_dom(text):
        try:
            soup = BeautifulSoup(text, "html5lib")
        except Exception as e:
            print(f"Unable to convert to DOM: {e}")
            raise
        return soup


pieces = {
    "3024": "1x1 Plate",
}

scraper = BricklinkPieceScraper()
for piece, desc in pieces.items():
    scraper.scrape(f"?P={piece}")
