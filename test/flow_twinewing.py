"""Replay all groves via the same controls as a keyboard or touch player."""
from playwright.sync_api import expect

ROUTES = [[26,35,107,35,35],
          [18,108,49,36,92,33],
          [20,51,36,19,35,50],
          [18,39,48,55,83,27,31,32],
          [19,36,49,37,95,30],
          [28,43,94,22,13,53,30,50,106,15],
          [91,49,24,57,6,49,32,47,52,47],
          [18,32,46,59,32,79,27,38,27,87]]

def run(p, narrow, snap, out):
    del out
    q=p.locator
    field=q('#field')
    go=q('#go')
    def tap(s):
        if narrow:q(s).tap()
        else:q(s).click()
    def event_steps(n):
        p.evaluate("""n => {
            for(let k=0;k<n;k++)window.dispatchEvent(new KeyboardEvent('keydown',
                {key:'ArrowRight',code:'ArrowRight',cancelable:true,bubbles:true}))
        }""",n)
    expect(go).to_be_enabled(timeout=15000)
    expect(go).to_have_text('Take flight')
    assert p.evaluate('document.images.length===0')
    snap('ready',{'orchard':'#field'})
    tap('#how')
    expect(q('dialog')).to_be_visible()
    expect(q('#heading')).to_have_text('How to fly')
    p.keyboard.press('Escape')
    tap('#levels')
    assert q('#choices button:disabled').count()==7
    tap('#stay')
    if narrow:tap('#field')
    else:p.keyboard.press('Space')
    expect(field).to_have_attribute('data-state','flight')
    p.keyboard.press('Escape')
    expect(q('#heading')).to_have_text('Flight paused')
    expect(q('dialog')).to_be_visible()
    p.keyboard.press('Escape')
    expect(q('dialog')).to_be_hidden()
    tap('#pause')
    expect(q('#heading')).to_have_text('Flight paused')
    p.keyboard.press('ArrowRight')
    expect(q('dialog')).to_be_visible()
    tap('#stay')
    tap('#mode')
    expect(q('#mode')).to_have_attribute('aria-checked','true')
    tap('#reset')
    if narrow:
        tap('#forward')
        tap('#back')
    else:
        p.keyboard.press('ArrowRight')
        p.keyboard.press('ArrowLeft')
    tap('#forward')
    expect(go).to_be_focused()
    p.keyboard.press('Space')
    expect(q('#coach')).to_contain_text('Just missed')
    p.keyboard.press('r')
    for i,counts in enumerate(ROUTES):
        if i>0:
            expect(go).to_have_text('Start in step mode')
            p.keyboard.press('Space')
        for j,number in enumerate(counts):
            event_steps(number)
            expect(go).to_have_text('Catch now!')
            if i==0 and j==0:snap('blossom',{'orchard':'#field'})
            if narrow and j==0:tap('#field')
            else:p.keyboard.press('Space')
            if i==3 and j==0:snap('fork')
        expect(field).to_have_attribute('data-state','won')
        expect(field).to_have_attribute('data-fruit','3')
        expect(q('#copy')).to_contain_text('0 missed catches')
        if i==0:
            expect(q('#copy')).to_contain_text('1675')
            snap('scored')
            tap('#replay')
            expect(field).to_have_attribute('data-at','0')
            tap('#levels')
            assert q('#choices button:disabled').count()==6
            tap('#choices button:nth-child(2)')
        elif i==7:
            expect(q('#copy')).to_contain_text('24 of 24')
            snap('home')
            tap('#replay')
            expect(q('#heading')).to_have_text('Choose a grove')
            assert q('#choices button:disabled').count()==0
            tap('#choices button:first-child')
        else:tap('#stay')
    expect(q('#best')).to_contain_text('1675')
    p.reload()
    expect(go).to_be_enabled()
    expect(q('#best')).to_contain_text('1675')
    tap('#levels')
    assert q('#choices button:disabled').count()==0
    tap('#stay')
    if not narrow:
        p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){
           throw new DOMException('Blocked by preference','SecurityError')}})""")
        p.reload()
        expect(go).to_be_enabled()
        expect(q('#best')).to_contain_text('Session only')
        tap('#mode')
        tap('#go')
        for number in ROUTES[0]:
            event_steps(number)
            p.keyboard.press('Space')
        expect(q('#copy')).to_contain_text('this session')
        tap('#replay')
        p.evaluate("""() => {
            Object.defineProperty(document,'hidden',{value:true, configurable:true})
            document.dispatchEvent(new Event('visibilitychange'))
            delete document.hidden
        }""")
        expect(q('#heading')).to_have_text('Flight paused')
        p.keyboard.press('p')
        expect(q('dialog')).to_be_hidden()
