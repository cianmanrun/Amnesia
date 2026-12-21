"""Publish or clear the Amnesia mint. Requires a signed-in Supabase CLI with SQL access."""
import argparse
import json
import shutil
import subprocess
from urllib.request import Request, urlopen
from pathlib import Path
import re
import time

PROJECT = 'pogzvrauvophhmeqxhsj'
ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

def address(value):
    if not 32 <= len(value) <= 44 or not all(c in ALPHABET for c in value):
        raise argparse.ArgumentTypeError('Expected a Solana base58 mint')
    n = 0
    for c in value:
        n = n*58 + ALPHABET.index(c)
    if len(value)-len(value.lstrip('1')) + (n.bit_length()+7)//8 != 32 or n == 0:
        raise argparse.ArgumentTypeError('Expected a nonzero 32-byte address')
    return value

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    args = parser.add_mutually_exclusive_group(required=True)
    args.add_argument('--mint',type=address)
    args.add_argument('--clear',action='store_true')
    args.add_argument('--status',action='store_true')
    parser.add_argument('--cli',default=shutil.which('supabase'))
    options = parser.parse_args()
    public = (Path(__file__).resolve().parents[1]/'frontend/js/mint.js').read_text('utf-8')
    key = re.search(r'sb_publishable_[\w-]+',public)[0]
    def read():
        req = Request(f'https://{PROJECT}.supabase.co/rest/v1/amnesia_mint?id=eq.1&select=mint,revision,changed_at',
                      headers={'apikey':key,'Cache-Control':'no-cache'})
        with urlopen(req,timeout=8) as res:
            return json.load(res)[0]
    before = read()
    if options.status:
        print(before)
        return
    if not options.cli:
        parser.error('Install the Supabase CLI or use --cli <path>')
    # Only validated base58 characters can reach the SQL literal.
    value = 'null' if options.clear else "'"+options.mint+"'"
    rev = int(before['revision'])
    sql = f'update public.amnesia_mint set mint={value}, revision=revision+1, changed_at=clock_timestamp() where id=1 and revision={rev} returning mint,revision,changed_at'
    proc = subprocess.run([options.cli,'db','query','--remote='+PROJECT,'--yes','-o','json',sql],
                          capture_output=True,text=True,encoding='utf-8',timeout=40)
    if proc.returncode:
        raise SystemExit('Write failed. Check Supabase CLI login and project access. Run --status before retrying.')
    if len(json.loads(proc.stdout)['rows']) != 1:
        raise SystemExit('Concurrent edit. Read --status first.')
    for _ in range(5):
        row = read()
        if row['revision']==rev+1 and row['mint']==options.mint:
            print('Verified',row)
            return
        time.sleep(.4)
    raise SystemExit('Readback mismatch. Check --status.')

if __name__ == '__main__':
    main()
