#!/usr/bin/env python3
"""
RSS Tracker - 抓取 RSS 订阅源并存储到数据库
"""

import sqlite3
import urllib.request
import xml.etree.ElementTree as ET
import time
import json
import os
from datetime import datetime

DB_PATH = '/root/.openclaw/workspace/personal-dashboard/backend/data/dashboard.db'

# Default User-Agent for RSS fetching
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (compatible; DataHub RSS Tracker/1.0)'
}

def get_db():
    """Get database connection"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def fetch_rss(url):
    """Fetch and parse RSS feed"""
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=15) as response:
        content = response.read().decode('utf-8', errors='replace')
    
    # Parse XML
    root = ET.fromstring(content)
    
    items = []
    
    # Detect RSS format
    if root.tag == 'rss':
        # RSS 2.0
        for item in root.findall('.//item'):
            title = item.findtext('title', '')
            link = item.findtext('link', '')
            description = item.findtext('description', '')
            pub_date = item.findtext('pubDate', '')
            
            if title and link:
                items.append({
                    'title': title.strip(),
                    'link': link.strip(),
                    'description': description.strip()[:500] if description else '',
                    'pub_date': pub_date
                })
    elif root.tag == '{http://www.w3.org/2005/Atom}feed' or 'atom' in root.tag.lower():
        # Atom
        for entry in root.findall('.//{http://www.w3.org/2005/Atom}entry'):
            title = entry.findtext('{http://www.w3.org/2005/Atom}title', '')
            link_elem = entry.find('.//{http://www.w3.org/2005/Atom}link')
            link = link_elem.get('href') if link_elem is not None else ''
            description = entry.findtext('{http://www.w3.org/2005/Atom}summary', '') or entry.findtext('{http://www.w3.org/2005/Atom}content', '')
            pub_date = entry.findtext('{http://www.w3.org/2005/Atom}updated', '') or entry.findtext('{http://www.w3.org/2005/Atom}published', '')
            
            if title and link:
                items.append({
                    'title': title.strip(),
                    'link': link.strip(),
                    'description': description.strip()[:500] if description else '',
                    'pub_date': pub_date
                })
    else:
        # Try generic parsing
        for item in root.findall('.//item') + root.findall('.//entry'):
            title = item.findtext('title', '')
            link = item.findtext('link', '')
            description = item.findtext('description', '') or item.findtext('summary', '')
            pub_date = item.findtext('pubDate', '') or item.findtext('updated', '') or item.findtext('published', '')
            
            if title and link:
                items.append({
                    'title': title.strip(),
                    'link': link.strip(),
                    'description': description.strip()[:500] if description else '',
                    'pub_date': pub_date
                })
    
    return items

def parse_pub_date(pub_date_str):
    """Try to parse publication date"""
    if not pub_date_str:
        return None
    
    formats = [
        '%a, %d %b %Y %H:%M:%S %z',  # RFC 822
        '%Y-%m-%dT%H:%M:%S%z',
        '%Y-%m-%dT%H:%M:%SZ',
        '%Y-%m-%d %H:%M:%S',
        '%Y-%m-%d',
    ]
    
    pub_date_str = pub_date_str.strip()
    
    for fmt in formats:
        try:
            return datetime.strptime(pub_date_str.replace(' +0000', ' +0000').replace(' GMT', ' +0000'), fmt)
        except:
            try:
                return datetime.strptime(pub_date_str.split('+')[0].strip(), fmt.replace('%z', ''))
            except:
                continue
    
    return None

def save_articles(source_id, articles):
    """Save articles to database"""
    conn = get_db()
    cursor = conn.cursor()
    
    saved = 0
    for article in articles:
        try:
            pub_date = parse_pub_date(article['pub_date'])
            pub_date_str = pub_date.strftime('%Y-%m-%d %H:%M:%S') if pub_date else None
            
            cursor.execute('''
                INSERT OR IGNORE INTO rss_articles (source_id, title, link, description, pub_date)
                VALUES (?, ?, ?, ?, ?)
            ''', (source_id, article['title'], article['link'], article['description'], pub_date_str))
            
            if cursor.rowcount > 0:
                saved += 1
        except Exception as e:
            print(f"  Error saving article: {e}")
            continue
    
    conn.commit()
    conn.close()
    return saved

def fetch_all():
    """Fetch all enabled RSS sources"""
    conn = get_db()
    sources = conn.execute('SELECT * FROM rss_sources WHERE enabled = 1').fetchall()
    conn.close()
    
    total_articles = 0
    success_count = 0
    error_count = 0
    
    for source in sources:
        print(f"\n📰 {source['name']} ({source['url']})")
        try:
            articles = fetch_rss(source['url'])
            print(f"  -> Found {len(articles)} articles")
            
            if articles:
                saved = save_articles(source['id'], articles)
                total_articles += saved
                print(f"  -> Saved {saved} new articles")
                success_count += 1
            else:
                print(f"  -> No articles found")
                
        except Exception as e:
            print(f"  -> Error: {e}")
            error_count += 1
        
        # Rate limiting
        time.sleep(1)
    
    print(f"\n✅ Done! Total: {total_articles} new articles from {success_count} sources, {error_count} errors")
    return total_articles

def cleanup_old_articles(days=30):
    """Delete articles older than specified days"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
        DELETE FROM rss_articles
        WHERE created_at < datetime('now', '-' || ? || ' days')
    ''', (days,))
    
    deleted = cursor.rowcount
    conn.commit()
    conn.close()
    
    print(f"🧹 Cleaned up {deleted} old articles (older than {days} days)")
    return deleted

if __name__ == '__main__':
    import sys
    
    if len(sys.argv) > 1:
        if sys.argv[1] == 'cleanup':
            days = int(sys.argv[2]) if len(sys.argv) > 2 else 30
            cleanup_old_articles(days)
        else:
            print("Usage: python rss_tracker.py [cleanup]")
    else:
        print("📡 DataHub RSS Tracker")
        print("=" * 40)
        fetch_all()
