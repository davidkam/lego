import json


data = []
try:
    with open('lego_colors.json', 'r') as file:
        inputdata = json.load(file)

    for element in inputdata['data']['elements']:
        hex_color = element['colorHex'] if element['colorHex'][0] != '#' else element['colorHex'][1:]
        color_name = element['facets']['color']['name'] 
        color_id = element['facets']['color']['key']
        data.append({
            'id': color_id,
            'name': color_name,
            'hex': hex_color,
        })

    with open(f"lego.json", "w") as file:
        json.dump(data, file, indent=4)

except FileNotFoundError:
    print("Error: The file 'data.json' was not found.")
except json.JSONDecodeError as e:
    print(f"Error decoding JSON: {e}")
