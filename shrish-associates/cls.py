# from bs4 import BeautifulSoup
# from openpyxl import Workbook, load_workbook
# import os

# # Step 1: Extract classes from HTML
# with open('ventures.html', 'r', encoding='utf-8') as file:
#     soup = BeautifulSoup(file, 'html.parser')

# all_classes = set()
# for tag in soup.find_all(True):
#     if tag.has_attr('class'):
#         all_classes.update(tag['class'])

# # Step 2: Excel file handling
# excel_path = 'classes.xlsx'

# # Create file if it doesn't exist
# if not os.path.exists(excel_path):
#     wb = Workbook()
#     ws = wb.active
#     ws.title = "Classes"
#     ws.append(['num', 'all classes'])
#     wb.save(excel_path)

# # Load existing workbook
# wb = load_workbook(excel_path)
# ws = wb.active

# # Step 3: Get existing class names to avoid duplicates
# existing_classes = {row[1].value for row in ws.iter_rows(min_row=2) if row[1].value}

# # Step 4: Append only new class names
# next_row = ws.max_row + 1
# for class_name in sorted(all_classes):
#     if class_name not in existing_classes:
#         ws.append([next_row - 1, class_name])
#         next_row += 1

# # Save changes
# wb.save(excel_path)
# print("✅ Classes appended successfully.")

# #------------------------------------------------------------------------------------------

from rembg import remove    
from PIL import Image
input_img = input("Enter the path of the image: ") # C:\Users\Windows\Desktop\D\Websites\shrish Assosiation\shrish-associates\assets\img\Commercial.jpg
output_img = input("Enter the output path for the image: ") # C:\Users\Windows\Desktop\D\Websites\shrish Assosiation\shrish-associates\Comercial.jpg

input = Image.open(input_img)
output = remove(input)
output.save(output_img)
print("✅ Background removed and image saved successfully.")