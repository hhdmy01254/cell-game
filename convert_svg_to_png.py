from PIL import Image, ImageDraw, ImageFont
import os

def create_simple_app_icon(png_path, width=512, height=512):
    try:
        # 创建透明背景的图像
        img = Image.new('RGBA', (width, height), color=(255, 255, 255, 0))
        draw = ImageDraw.Draw(img)
        
        # 绘制背景
        draw.ellipse([(50, 50), (462, 462)], fill='#667eea')  # 主圆形背景
        draw.ellipse([(120, 120), (392, 392)], fill='#e0f7fa')  # 细胞背景
        
        # 绘制细胞核
        draw.ellipse([(200, 180), (312, 292)], fill='#b3e5fc')  # 细胞核
        # 细胞核内结构
        draw.ellipse([(220, 200), (240, 220)], fill='#81d4fa')
        draw.ellipse([(260, 210), (280, 230)], fill='#81d4fa')
        draw.ellipse([(240, 250), (270, 280)], fill='#81d4fa')
        
        # 绘制线粒体
        draw.line([(150, 350), (190, 350)], fill='#ff9800', width=15)
        draw.line([(190, 350), (230, 350)], fill='#ff9800', width=15)
        draw.line([(170, 350), (190, 350)], fill='#ff9800', width=8)
        draw.line([(190, 350), (210, 350)], fill='#ff9800', width=8)
        
        # 绘制核糖体
        draw.ellipse([(330, 300), (350, 320)], fill='#8bc34a')
        draw.ellipse([(350, 280), (360, 290)], fill='#8bc34a')
        draw.ellipse([(360, 320), (372, 332)], fill='#8bc34a')
        
        # 绘制高尔基体
        # 使用普通矩形代替圆角矩形（PIL的rectangle不支持radius参数）
        draw.rectangle([(130, 220), (170, 235)], fill='#9c27b0')
        draw.rectangle([(120, 245), (180, 260)], fill='#9c27b0')
        draw.rectangle([(130, 270), (170, 285)], fill='#9c27b0')
        
        # 尝试加载字体并绘制文字
        try:
            # 尝试加载不同的中文字体
            font = None
            for font_path in ['simhei.ttf', 'msyh.ttc', 'Arial.ttf']:
                try:
                    font = ImageFont.truetype(font_path, 40)
                    break
                except:
                    continue
            
            # 如果没有找到字体，使用默认字体
            if font:
                draw.text((256, 420), "细胞连连看", font=font, fill='white', anchor='mm')
            else:
                # 没有字体时绘制简单图标
                draw.ellipse([(230, 400), (280, 450)], fill='white')
        except:
            # 字体加载失败时的备用方案
            draw.ellipse([(230, 400), (280, 450)], fill='white')
        
        # 保存图像
        img.save(png_path)
        
        # 检查文件大小
        file_size_kb = os.path.getsize(png_path) / 1024
        print(f"PNG图标已成功创建: {png_path}")
        print(f"文件大小: {file_size_kb:.2f} KB")
        
        if file_size_kb > 200:
            print("警告: 文件大小超过200KB，可能需要优化")
        
    except Exception as e:
        print(f"创建图标时出错: {e}")

if __name__ == "__main__":
    png_file = "app_icon.png"
    create_simple_app_icon(png_file)
    
    # 验证文件是否创建成功
    if os.path.exists(png_file):
        print("图标创建成功！您现在可以使用这个app_icon.png文件作为应用商店提交的图标。")
    else:
        print("图标创建失败，请手动创建一个512x512像素的PNG图标。")