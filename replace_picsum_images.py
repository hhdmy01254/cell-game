#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
替换所有HTML文件中的picsum.photos图片链接为SVG占位符
彻底解决图片加载错误问题
"""

import os
import re
import glob
import random

# 颜色列表，用于生成不同颜色的占位符
def get_color_palette():
    return [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
        '#F7DC6F', '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA',
        '#D7BDE2', '#AED6F1', '#FAD7A0', '#A3E4D7', '#E8DAEF'
    ]

# 生成SVG占位符
def generate_svg_placeholder(width, height, text='', color=None):
    """生成一个SVG占位符的Data URI"""
    colors = get_color_palette()
    
    # 如果没有指定颜色，基于尺寸和文本生成一个固定的颜色
    if color is None:
        hash_val = (str(width) + str(height) + text).encode()
        color_index = sum(hash_val) % len(colors)
        color = colors[color_index]
    
    # 计算字体大小
    font_size = min(width, height) // 10
    
    # 生成SVG内容并进行URL编码
    svg_template = '''data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='{width}' height='{height}'%3E%3Crect width='100%25' height='100%25' fill='{color}'/%3E%3Ctext x='50%25' y='50%25' font-family='Arial' font-size='{font_size}' text-anchor='middle' fill='white' dominant-baseline='middle'%3E{text}%3C/text%3E%3C/svg%3E'''
    
    # 替换特殊字符
    text = text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    color = color.replace('#', '%23')
    
    return svg_template.format(
        width=width, 
        height=height, 
        color=color, 
        font_size=font_size, 
        text=text
    )

# 从picsum URL中提取尺寸
def extract_dimensions_from_url(url):
    """从picsum.photos URL中提取宽度和高度"""
    # 匹配不同格式的picsum URL
    patterns = [
        r'picsum\.photos/(\d+)/(\d+)',  # 格式1: picsum.photos/800/600
        r'picsum\.photos/id/\d+/(\d+)/(\d+)',  # 格式2: picsum.photos/id/123/800/600
    ]
    
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return int(match.group(1)), int(match.group(2))
    
    # 默认尺寸
    return 200, 200

# 获取图片的占位符文本
def get_placeholder_text(alt_text):
    """根据alt文本生成占位符文本"""
    if not alt_text:
        return '图片'
    
    # 根据alt文本内容生成不同的占位符文本
    if '用户' in alt_text:
        return '用户'
    elif '游戏' in alt_text:
        return '游戏'
    elif '细胞' in alt_text:
        return '细胞'
    elif '青春' in alt_text:
        return '青春'
    else:
        # 返回alt文本的前两个字符
        return alt_text[:2]

# 处理单个HTML文件
def process_html_file(file_path):
    """替换HTML文件中的所有picsum.photos链接"""
    print(f'正在处理文件: {file_path}')
    
    # 读取文件内容
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 匹配所有img标签中的picsum.photos链接
    img_pattern = r'<img\s+[^>]*src=["\'](https?://[^"\']*picsum\.photos[^"\']*)["\'][^>]*alt=["\']([^"\']*)["\'][^>]*>'
    
    def replace_match(match):
        url = match.group(1)
        alt_text = match.group(2)
        
        # 提取尺寸
        width, height = extract_dimensions_from_url(url)
        
        # 获取占位符文本
        placeholder_text = get_placeholder_text(alt_text)
        
        # 生成SVG占位符
        svg_placeholder = generate_svg_placeholder(width, height, placeholder_text)
        
        # 替换链接
        img_tag = match.group(0)
        return img_tag.replace(url, svg_placeholder)
    
    # 替换所有匹配的img标签
    new_content = re.sub(img_pattern, replace_match, content)
    
    # 写回文件
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(new_content)
    
    print(f'文件处理完成: {file_path}')

# 主函数
def main():
    """主函数，处理所有HTML文件"""
    # 获取当前目录中的所有HTML文件
    html_files = glob.glob(os.path.join(os.getcwd(), '*.html'))
    
    if not html_files:
        print('没有找到HTML文件')
        return
    
    print(f'找到 {len(html_files)} 个HTML文件，准备替换picsum.photos链接...')
    
    # 处理每个HTML文件
    for html_file in html_files:
        process_html_file(html_file)
    
    print('所有文件处理完成！')
    print('现在所有的picsum.photos图片都已替换为本地SVG占位符，不会再有图片加载错误。')

if __name__ == '__main__':
    main()