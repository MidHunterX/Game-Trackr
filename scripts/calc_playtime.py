import json

# Typically located at: {playnite-installation}/ExtensionsData/{unique-id}/GameActivity/{unique-game-id}.json
# Yeah there's gonna be TONS of ids so, just grep it out
json_string = '''
{"SessionPlaytime":69420,"Items":[{"SourceID":"00000000-0000-0000-0000-000000000000","PlatformIDs":["6b871436-8fba-4c23-949f-ffefd8f1583e"],"GameActionName":"Game Name","IdConfiguration":1,"DateSession":"1970-01-01T00:00:00.0000000Z","ElapsedSeconds":42,"Details":[]}],"DateLastRefresh":"0001-01-01T00:00:00Z","GameExist":true,"Id":"5u17-y00x5-50z37u1a6-y1x3-7u15-4l50-4n5w3r-70-l1f3-m3n710n3d","Name":"Game Full Name"}
'''

data = json.loads(json_string)
total_seconds = sum(item.get("ElapsedSeconds", 0) for item in data.get("Items", []))
session_playtime = data.get("SessionPlaytime", 0)

print(f"Total seconds (sum of ElapsedSeconds): {total_seconds}")
print(f"SessionPlaytime from JSON:             {session_playtime}")
print(f"Match: {total_seconds == session_playtime}")

print("\nBreakdown per session:")
for item in data.get("Items", []):
    print(f"  {item['DateSession']} -> {item['ElapsedSeconds']} seconds "
          f"({item['ElapsedSeconds'] / 3600:.2f} hours)")

hours = total_seconds // 3600
minutes = (total_seconds % 3600) // 60
seconds = total_seconds % 60
print(f"\nFormatted total: {hours}h {minutes}m {seconds}s")
