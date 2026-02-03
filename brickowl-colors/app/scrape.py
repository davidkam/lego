import logging
import json
import time
import re

from bs4 import BeautifulSoup
import cssutils
import pycurl_requests as requests

cssutils.log.setLevel(logging.ERROR)


class BrickowlColorScraper:
    BASE_URL = "https://www.brickowl.com/colors"
    HEADERS = {
        "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 11_2_2) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/88.0.4324.192 Safari/537.36"
    }

    def __init__(self):
        self.raw_data = []
        self.timestamp = round(time.time() * 1000)

    def scrape(self):
        url = f"{self.BASE_URL}"
        response = self.get_contents(url, self.HEADERS)
        dom = self.to_dom(response)
        items = self.get_items(dom)
        for item in items:
            self.process_item(item)
        self.flatten()
        '''
        self.export_data()
        '''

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
                dom.find("table", class_="dt-table")
                .find("tbody")
                .find_all("tr")
            )
        except Exception as e:
            print(f"Unable to get items: {e}")
            raise
        return items

    def process_item(self, item):
        color_code = ""
        color_name = ""
        tds = item.find_all("td")
        lego_color_id = str(tds[3].text.strip())
        bo_color_name = tds[1].text.strip()
        lego_color_name = tds[2].text.strip()
        hex_color = tds[0].find("span").get("title").strip()
        bl_color_name = tds[6].text.strip()
        regex = '[&?]color=([^&]*)'
        bo_color_id = re.search(regex,tds[1].find("a")['href']).group(1)
        item_data = {
            'bo_color_name': bo_color_name,
            'lego_color_name': lego_color_name,
            'hex_color': hex_color,
            'bl_color_name': bl_color_name,
            'bo_color_id': bo_color_id,
            'lego_color_id': lego_color_id,
        }
        self.raw_data.append(item_data)

    def flatten(self):
        data = self.group_by_bocolor()
        data = self.flatten_by_lego_id(data)
        for color_name, items in data.items():
            color_name = color_name.title()
            if len(items) == 1:
                item = items[0]
                if len(item['lego_color_names']) != 0:
                    # multiple lego colors
                    print(1, color_name, item)
                    print()
                else:
                    # single lego color
                    lego_color_name = item['lego_color_name'].title()
                    # if lego_color_name != color_name:

            else:
                print("2", color_name, items)
                print()
            for item in items:
                pass
                # print(color_name, item)

    def group_by_bocolor(self):
        """
        flattens data by combining lines by BO color name
        """
        data = {}
        for item in self.raw_data:
            color_name = item['bo_color_name']
            data_item = {
                'lego_color_id': item['lego_color_id'],
                'lego_color_name': item['lego_color_name'],
                'hex_color': item['hex_color'],
                'bl_color_name': item['bl_color_name'],
                'bo_color_id': item['bo_color_id'],
            }
            if color_name in data:
                data[color_name].append(data_item)
            else:
                data[color_name] = [data_item]
        return data
            
    def flatten_by_lego_id(self, input_data):
        data = {}
        for color_name, items in input_data.items():
            if len(items) == 1:
                data[color_name] = [{
                    'lego_color_id': items[0]['lego_color_id'],
                    'lego_color_name': items[0]['lego_color_name'],
                    'lego_color_names': [],
                    'hex_color': items[0]['hex_color'],
                    'bl_color_name': items[0]['bl_color_name'],
                    'bo_color_id': items[0]['bo_color_id'],
                }]
                continue
            lego_id_list = set(i['lego_color_id'] for i in items)
            lego_color_list = set(i['lego_color_name'] for i in items)
            if len(lego_id_list) == 1:
                data[color_name] = [{
                    'lego_color_id': lego_id_list.pop(),
                    'lego_color_name': '',
                    'lego_color_names': list(lego_color_list),
                    'hex_color': items[0]['hex_color'],
                    'bl_color_name': items[0]['bl_color_name'],
                    'bo_color_id': items[0]['bo_color_id'],
                }]
            else:
                data[color_name] = []
                for item in items:
                    data[color_name].append({
                        'lego_color_id': item['lego_color_id'],
                        'lego_color_name': item['lego_color_name'],
                        'lego_color_names': [],
                        'hex_color': item['hex_color'],
                        'bl_color_name': item['bl_color_name'],
                        'bo_color_id': item['bo_color_id'],
                    })

        return data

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


scraper = BrickowlColorScraper()
scraper.scrape()
