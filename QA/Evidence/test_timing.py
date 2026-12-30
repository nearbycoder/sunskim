"""Run with python QA/Evidence/test_timing.py. No GPU or recorded shift needed."""
from copy import deepcopy
import unittest

from collect import display_observations, interval_stats


def record(grade, phase, ticks, *peaks):
    width = 1789 if phase in ('sweep','delivery') else 0
    return dict(kind='frames', grade=grade, phase=phase, minWidth=width, maxWidth=width,
                ticks=ticks, slowest=list(peaks))


class FrameTiming(unittest.TestCase):
    def setUp(self):
        self.events = [
            record(1,'sweep',{'166':10000,'167':20000}),
            dict(kind='first',earned=6200),
            record(1,'delivery',{'200':496,'300':1,'500':1},[500,509950],[300,500000]),
            record(1,'workshop',{'250':4}),
            record(2,'journal',{'500':1},[500,510100]),
            record(2,'garage',{'200':10}),
            record(2,'map',{'1000':1},[1000,510350]),
            record(2,'reload',{'2000':4},[2000,510450],[2000,510650],[2000,510850]),
            record(2,'sweep',{'167':10530,'166':14070}),
        ]
        self.grades = [dict(wall=510.1),dict(wall=920.663)]

    def test_nearest_rank_and_strict_gap_boundaries(self):
        r = interval_stats({501:1,500:9,250:490,167:500})
        self.assertEqual((r['callbacks'],r['p50ms'],r['p99ms'],r['p999ms'],r['maxMs']),
                         (1000,16.7,25,50,50.1))
        self.assertEqual((r['over25ms'],r['over50ms']),(10,1))
        self.assertEqual(r['seconds'],21.1001)
        self.assertEqual(r['perSecond'],round(1000/21.1001,3))

    def test_whole_timeline_and_play_are_distinct(self):
        rows, totals = display_observations(self.events,self.grades)
        self.assertEqual(len(rows),8)
        self.assertEqual(rows[0]['peakAtSeconds'],'')
        self.assertEqual(rows[1]['peakAtSeconds'],509.95)
        self.assertEqual(totals['all']['seconds'],self.grades[-1]['wall'])
        self.assertEqual(totals['play']['callbacks'],55098)
        self.assertEqual(totals['play']['maxMs'],50)
        self.assertEqual(totals['reload']['over50ms'],4)
        self.assertEqual(totals['all']['over50ms'],5)
        self.assertEqual(totals['all']['over25ms'],8)

    def test_invalid_histogram(self):
        for bad in ({},{0:1},{-1:3},{1:0},{100:True},{1.5:2},{'167':9}):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                interval_stats(bad)

    def test_missing_reordered_or_duplicate_data(self):
        for bad in (self.events[:-1],self.events[1:],list(reversed(self.events)),
                    [self.events[0],*self.events],self.events[:2]+self.events[3:]):
            with self.subTest(size=len(bad)), self.assertRaises(ValueError):
                display_observations(bad,self.grades)

    def test_corrupted_timing_records(self):
        for i,changes in [
            (0,dict(ticks={'166':10000,'168':20000})), (0,dict(ticks={'0166':10000,'167':20000})),
            (0,dict(ticks={'166':-1})), (0,dict(ticks={})), (0,dict(grade=True)),
            (0,dict(minWidth=0)), (0,dict(maxWidth=2000)), (0,dict(minWidth=1790)),
            (0,dict(phase='other')), (3,dict(maxWidth=1789)),
            (2,dict(slowest=[[500,509950],[301,500000]])),
            (2,dict(slowest=[[500,510300],[300,500000]])),
            (2,dict(slowest=[[500,509950],[300]])), (2,dict(slowest=[])),
            (7,dict(slowest=[[2000,500000]]*3)),
        ]:
            bad = deepcopy(self.events)
            bad[i].update(changes)
            with self.subTest(row=i,changes=changes), self.assertRaises(ValueError):
                display_observations(bad,self.grades)


if __name__=='__main__':
    unittest.main()
